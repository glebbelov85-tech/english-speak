// Ставит иконку и сведения о версии в English Speak.exe без Windows (вместо rcedit)
const fs = require('fs'), path = require('path');
const ResEdit = require('resedit'), png2icons = require('png2icons');
const pkg = require('./package.json');
const exe = path.join(__dirname, '..', 'build', 'windows', 'win-unpacked', 'English Speak.exe');
const ico = png2icons.createICO(fs.readFileSync(path.join(__dirname, 'res', 'icon.png')), png2icons.BICUBIC, 0, false, true);
fs.writeFileSync(path.join(__dirname, 'res', 'icon.ico'), ico);
const data = fs.readFileSync(exe);
const e = ResEdit.NtExecutable.from(data, { ignoreCert: true });
const res = ResEdit.NtExecutableResource.from(e);
const iconFile = ResEdit.Data.IconFile.from(ico);
const groups = ResEdit.Resource.IconGroupEntry.fromEntries(res.entries);
const gid = groups.length ? groups[0].id : 1, lang = groups.length ? groups[0].lang : 1033;
ResEdit.Resource.IconGroupEntry.replaceIconsForResource(res.entries, gid, lang, iconFile.icons.map(i => i.data));
const vi = ResEdit.Resource.VersionInfo.fromEntries(res.entries)[0] || ResEdit.Resource.VersionInfo.createEmpty();
const [a, b, c] = pkg.version.split('.').map(Number);
vi.setFileVersion(a, b, c, 0, 1033); vi.setProductVersion(a, b, c, 0, 1033);
vi.setStringValues({ lang: 1033, codepage: 1200 }, {
  ProductName: 'English Speak', FileDescription: 'English Speak', CompanyName: 'Naumov.soft',
  LegalCopyright: '(c) 2026 Naumov A.A.', OriginalFilename: 'English Speak.exe', InternalName: 'English Speak',
  FileVersion: pkg.version, ProductVersion: pkg.version
});
vi.outputToResourceEntries(res.entries);
res.outputResource(e);
fs.writeFileSync(exe, Buffer.from(e.generate()));
console.log('icon + version set:', exe);
