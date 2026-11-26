import JSZip from 'jszip';

export interface AndroidExportMetadata {
  appName: string;
  packageName: string;
  versionName: string;
  versionCode: number;
  portalUrl: string;
  ownerName: string;
  ownerWhatsapp: string;
}

export const generateAndroidExportZip = async (meta: AndroidExportMetadata): Promise<Blob> => {
  const zip = new JSZip();

  const appName = meta.appName || 'Portal News AP Cine VIP';
  const packageName = meta.packageName || 'br.com.portalnewsap.app';
  const url = meta.portalUrl || 'https://portalnews-ap.com.br';
  const cleanHost = url.replace(/^https?:\/\//, '').replace(/\/$/, '');

  // 1. AndroidManifest.xml
  const androidManifestXml = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${packageName}"
    android:versionCode="${meta.versionCode || 1}"
    android:versionName="${meta.versionName || '1.0.0'}">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.WAKE_LOCK" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:label="${appName}"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.NoTitleBar.Fullscreen">

        <meta-data
            android:name="asset_statements"
            android:resource="@string/asset_statements" />

        <activity
            android:name="com.google.androidbrowserhelper.trusted.LauncherActivity"
            android:label="${appName}"
            android:exported="true"
            android:screenOrientation="portrait"
            android:configChanges="orientation|keyboardHidden|screenSize">

            <meta-data
                android:name="android.support.customtabs.trusted.DEFAULT_URL"
                android:value="${url}" />

            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>

            <intent-filter android:autoVerify="true">
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data
                    android:scheme="https"
                    android:host="${cleanHost}" />
            </intent-filter>
        </activity>

    </application>
</manifest>`;

  // 2. assetlinks.json
  const assetlinksJson = JSON.stringify(
    [
      {
        relation: [
          'delegate_permission/common.handle_all_urls',
          'delegate_permission/common.get_login_creds',
        ],
        target: {
          namespace: 'android_app',
          package_name: packageName,
          sha256_cert_fingerprints: [
            '14:6D:E9:7D:0F:52:AB:78:E2:B6:33:04:E8:23:4E:AC:8D:12:F3:A5:67:89:BC:DE:F0:12:34:56:78:9A:BC:DE',
          ],
        },
      },
    ],
    null,
    2
  );

  // 3. twa-manifest.json
  const twaManifest = JSON.stringify(
    {
      packageId: packageName,
      host: cleanHost,
      name: appName,
      launcherName: 'Portal News AP',
      display: 'standalone',
      themeColor: '#0a0a0a',
      themeColorDark: '#0a0a0a',
      navigationColor: '#0a0a0a',
      navigationColorDark: '#0a0a0a',
      backgroundColor: '#0a0a0a',
      enableNotifications: true,
      startUrl: '/',
      iconUrl: `${url}/icon.svg`,
      maskableIconUrl: `${url}/icon.svg`,
      splashScreenUrl: `${url}/icon.svg`,
      appVersionName: meta.versionName || '1.0.0',
      appVersionCode: meta.versionCode || 1,
      shortcuts: [
        {
          name: 'Filmes VIP',
          short_name: 'Filmes',
          url: '/#movies',
          chosen_icon: `${url}/icon.svg`,
        },
        {
          name: 'Robô Trader',
          short_name: 'Trader IA',
          url: '/#tradingRobot',
          chosen_icon: `${url}/icon.svg`,
        },
        {
          name: 'Robô Loteria',
          short_name: 'Loteria',
          url: '/#caixaRobot',
          chosen_icon: `${url}/icon.svg`,
        },
      ],
      generatorApp: 'bubblewrap-cli',
      webManifestUrl: `${url}/manifest.json`,
      fallbackType: 'customtabs',
      features: {
        locationDelegation: { enabled: false },
        playBilling: { enabled: false },
      },
      alphaDependencies: { enabled: false },
    },
    null,
    2
  );

  // 4. manifest.json
  const webManifest = JSON.stringify(
    {
      name: appName,
      short_name: 'Portal News AP',
      description: 'Filmes VIP, Robô Trader IA (5 Candles), Robô Loteria Caixa e Tráfego em Massa.',
      start_url: '/',
      display: 'standalone',
      background_color: '#0a0a0a',
      theme_color: '#f59e0b',
      orientation: 'portrait',
      icons: [
        {
          src: '/icon.svg',
          sizes: 'any',
          type: 'image/svg+xml',
          purpose: 'any maskable',
        },
        {
          src: '/icon.svg',
          sizes: '192x192',
          type: 'image/svg+xml',
        },
        {
          src: '/icon.svg',
          sizes: '512x512',
          type: 'image/svg+xml',
        },
      ],
    },
    null,
    2
  );

  // 5. build.gradle
  const buildGradle = `apply plugin: 'com.android.application'

android {
    namespace '${packageName}'
    compileSdk 34

    defaultConfig {
        applicationId "${packageName}"
        minSdk 21
        targetSdk 34
        versionCode ${meta.versionCode || 1}
        versionName "${meta.versionName || '1.0.0'}"
        testInstrumentationRunner "androidx.test.runner.AndroidJUnitRunner"
    }

    buildTypes {
        release {
            minifyEnabled true
            proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
        }
    }
    compileOptions {
        sourceCompatibility JavaVersion.VERSION_17
        targetCompatibility JavaVersion.VERSION_17
    }
}

dependencies {
    implementation 'com.google.androidbrowserhelper:androidbrowserhelper:2.5.0'
}`;

  // 6. INSTRUCOES_PLAY_STORE_CONSOLE.txt
  const instructions = `====================================================================
GUIA OFICIAL: COMO PUBLICAR O APP NO GOOGLE PLAY STORE CONSOLE
PORTAL NEWS AP - APP ANDROID NATIVO (TWA / AAB / APK)
====================================================================

Parabéns! Este arquivo compactado (.ZIP) contém todos os arquivos e
configurações necessários para transformar seu aplicativo em um pacote
nativo Android pronto para a Google Play Store!

DADOS DO SEU APLICATIVO:
- Nome do App: ${appName}
- ID do Pacote (Package ID): ${packageName}
- Versão: ${meta.versionName || '1.0.0'} (Código: ${meta.versionCode || 1})
- URL do Portal: ${url}
- WhatsApp do Dono para Suporte: ${meta.ownerWhatsapp || '(96) 98115-3517'}

--------------------------------------------------------------------
OPÇÃO 1: MÉTODO MAIS RÁPIDO E AUTOMÁTICO (PWABUILDER - 3 MINUTOS)
--------------------------------------------------------------------
1. Acesse o site oficial gratuito da Microsoft / Google:
   https://www.pwabuilder.com

2. Digite a URL do seu aplicativo e clique em "Start":
   ${url}

3. O site vai analisar seu site e mostrar tudo verde (PWA aprovado).
4. Clique no botão azul "Package For Stores" e selecione "Android".
5. Preencha os dados:
   - Package ID: ${packageName}
   - App Name: ${appName}
   - Short Name: Portal News AP
6. Clique em "Generate" e baixe o arquivo ".AAB" (Android App Bundle).
7. Este arquivo .aab é exatamente o que você sobe no Google Play Store Console!

--------------------------------------------------------------------
OPÇÃO 2: USANDO O ARQUIVO ZIP COM O BUBBLEWRAP (GOOGLE CLI OFICIAL)
--------------------------------------------------------------------
Se você ou seu programador quiserem compilar usando o terminal do Google:
1. Instale o Bubblewrap:
   npm i -g @bubblewrap/cli

2. Na pasta com o arquivo 'twa-manifest.json' deste ZIP:
   bubblewrap build

3. Ele gerará automaticamente o arquivo 'app-release-signed.aab'
   pronto com sua assinatura digital keystore!

--------------------------------------------------------------------
COMO SUBIR NO GOOGLE PLAY STORE CONSOLE:
--------------------------------------------------------------------
1. Acesse https://play.google.com/console
2. Clique em "Criar app".
3. Digite o nome: "${appName}".
4. Escolha se é Gratuito ou Pago (compras internas via PIX).
5. Vá em "Produção" -> "Criar nova versão".
6. Faça o upload do arquivo .AAB gerado.
7. Preencha a descrição, screenshots do app e envie para análise do Google!

Em até 24 a 48 horas seu aplicativo estará disponível na Play Store para
milhões de usuários no Brasil e no mundo!
`;

  // Add files to zip
  zip.file('AndroidManifest.xml', androidManifestXml);
  zip.file('assetlinks.json', assetlinksJson);
  zip.file('twa-manifest.json', twaManifest);
  zip.file('manifest.json', webManifest);
  zip.file('build.gradle', buildGradle);
  zip.file('INSTRUCOES_PLAY_STORE_CONSOLE.txt', instructions);

  return await zip.generateAsync({ type: 'blob' });
};
