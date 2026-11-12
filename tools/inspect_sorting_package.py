#!/usr/bin/env python3
"""Read-only inspection of a user-supplied Sortime 1.1.8 XAPK.

Install optional analysis dependencies: pip install UnityPy dnfile dncil
Run: python inspect_sorting_package.py GAME.xapk --out /tmp/sorting-analysis
Output includes proprietary artifacts for private local analysis only. Keep it
outside the original-game source/distribution. No target code is executed.
"""
import argparse
import collections
import hashlib
import io
import json
from pathlib import Path
import re
import zipfile

import UnityPy
import dnfile
from dncil.cil.body import CilMethodBody
from dncil.cil.body.reader import CilMethodBodyReaderBytes
from dncil.clr.token import Token, StringToken


def sha256(path):
    digest = hashlib.sha256()
    with path.open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(chunk)
    return digest.hexdigest()


def inspect_assembly(path, destination):
    pe = dnfile.dnPE(str(path))
    parents = {id(r.NestedClass.row): r.EnclosingClass.row
               for r in pe.net.mdtables.NestedClass}
    owners = {}

    def type_name(row):
        if id(row) in parents:
            return type_name(parents[id(row)]) + '+' + str(row.TypeName)
        return str(row.TypeNamespace) + '.' + str(row.TypeName)

    for row in pe.net.mdtables.TypeDef:
        for member in [*row.FieldList, *row.MethodList]:
            owners[id(member.row)] = type_name(row)

    def name(row):
        if hasattr(row, 'Name'):
            return owners.get(id(row), '') + '.' + str(row.Name)
        if hasattr(row, 'TypeName'):
            return type_name(row)
        return '<generic type signature>'

    def operand(value):
        if isinstance(value, StringToken):
            return repr(pe.net.user_strings.get(value.rid).value)
        if isinstance(value, Token):
            row = pe.net.mdtables.tables[value.table].rows[value.rid - 1]
            if value.table == 43:
                return 'generic ' + name(row.Method.row)
            if value.table == 10:
                return name(row.Class.row) + '::' + str(row.Name)
            return name(row)
        return str(value)

    destination.mkdir(exist_ok=True)
    index, errors = [], []
    for row in pe.net.mdtables.TypeDef:
        full = type_name(row)
        if not full.startswith('Game.Hotfix.Level.'):
            continue
        lines = []
        for member in row.MethodList:
            method = member.row
            token = 0x06000000 | member.row_index
            entry = {'type': full, 'name': str(method.Name),
                     'token': f'0x{token:08x}', 'rva': method.Rva}
            index.append(entry)
            lines.append(f'\nMETHOD {method.Name} token=0x{token:08x} RVA={method.Rva:x}')
            if not method.Rva:
                continue
            try:
                body = CilMethodBody(CilMethodBodyReaderBytes(pe.get_data(method.Rva)))
                for ins in body.instructions:
                    arg = '' if ins.operand is None else operand(ins.operand)
                    lines.append(f'{ins.offset:04x}: {ins.opcode.name:18} {arg}')
            except Exception as error:
                message = f'{type(error).__name__}: {error}'
                lines.append('UNDECODED ' + message)
                errors.append({**entry, 'error': message})
        safe_name = re.sub(r'[^A-Za-z0-9._+-]', '_', full)
        (destination / f'{safe_name}.il').write_text('\n'.join(lines))
    return index, errors


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('xapk', type=Path)
    parser.add_argument('--out', required=True, type=Path)
    args = parser.parse_args()
    output = args.out.resolve()
    project = Path(__file__).resolve().parents[1]
    if output == project or project in output.parents:
        parser.error('--out must be outside the original game project')
    output.mkdir(parents=True, exist_ok=True)
    extracted = output / 'extracted'
    extracted.mkdir(exist_ok=True)
    # Repeating transform recovered from the known UnityFS signature/padding.
    key = bytes.fromhex('81c2c8c2c34f0751aabfec4a1b84db97')
    layouts, assets = [], []
    with zipfile.ZipFile(args.xapk) as outer:
        with zipfile.ZipFile(io.BytesIO(outer.read('UnityDataAssetPack.apk'))) as pack:
            paths = [n for n in pack.namelist() if n.endswith('.bundle')
                     and ('/Config/' in n or '/HotfixPackage/' in n)]
            for path in paths:
                raw = pack.read(path)
                if not raw.startswith(b'UnityFS\0'):
                    raw = bytes(value ^ key[i % len(key)] for i, value in enumerate(raw))
                if not raw.startswith(b'UnityFS\0'):
                    raise ValueError(f'Unknown configuration encoding: {path}')
                environment = UnityPy.load(raw)
                for obj in environment.objects:
                    if obj.type.name == 'MonoBehaviour':
                        layouts.append(obj.read_typetree())
                    elif obj.type.name == 'TextAsset':
                        data = obj.read()
                        name = str(data.m_Name)
                        if Path(name).name != name or name in {'.', '..'}:
                            raise ValueError('Unexpected asset name')
                        value = data.m_Script.encode('utf-8', 'surrogateescape')
                        (extracted / name).write_bytes(value)
                        assets.append({'name': name, 'bytes': len(value),
                                       'sha256': hashlib.sha256(value).hexdigest()})
    (output / 'level-assets.json').write_text(json.dumps(layouts, ensure_ascii=False, indent=2))
    tables = {}
    for name in ['tblevel', 'tblevel_b', 'tblevel_c', 'tblevel_iaa', 'tblevel_iaa_b']:
        rows = json.loads((extracted / name).read_text())
        tables[name] = {'records': len(rows),
                       'by_LevelType': dict(collections.Counter(r['LevelType'] for r in rows)),
                       'unique_layouts': len({r['LevelAsset'] for r in rows}),
                       'fixed_config_records': sum(bool(r['FixedConfig']) for r in rows)}
    index, errors = inspect_assembly(extracted / 'Hotfix.dll', output / 'il')
    summary = {'xapk_sha256': sha256(args.xapk), 'text_assets': assets,
               'layout_count': len(layouts),
               'shelves_per_layout_range': [min(len(x['containers']) for x in layouts),
                                            max(len(x['containers']) for x in layouts)],
               'tables': tables, 'indexed_methods': len(index), 'decode_errors': errors}
    (output / 'method-index.json').write_text(json.dumps(index, indent=2))
    (output / 'summary.json').write_text(json.dumps(summary, indent=2))
    print(json.dumps({'output': str(output), 'layouts': len(layouts), 'tables': tables,
                      'indexed_methods': len(index), 'decode_errors': len(errors)}, indent=2))
    if errors:
        raise SystemExit(1)


if __name__ == '__main__':
    main()
