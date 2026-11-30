# Упаковка English Speak для RuStore и Windows

Исходник - готовый сайт `docs/`. `prepare_web.py` делает из него офлайн-копию: шрифты внутри файла, без service worker, без личного имени по умолчанию, без упоминаний ИИ-функций Claude (вне Claude они не работают).

## Android (RuStore)
`android/` - оболочка WebView: страница из assets по адресу https://appassets.androidplatform.net/, микрофон для записи голоса, системное распознавание речи вместо Web Speech API (`platform.js` + `MainActivity.java`).

    sudo apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23
    ES_KEYSTORE=/путь/englishspeak-release.p12 ES_KS_PASS=пароль ./android/build_apk.sh

Новая версия: поднять `versionCode` и `versionName` в `android/AndroidManifest.xml`.

## Windows
`windows/` - Electron + установщик NSIS. Пробный период 14 дней и проверка ключа Pro в `app/license.js` (подпись Ed25519, в репозитории только открытая часть). Генератор ключей и ключ подписи APK в репозиторий не кладутся.

    sudo apt install nsis
    cd windows && npm install && python3 ../prepare_web.py windows && npm run dist

Новая версия: поднять `version` в `package.json` и `VERSION` в `installer.nsi`.
