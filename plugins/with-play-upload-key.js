// Signs Android release builds with the Google Play upload key, kept outside the repository in
// ~/.playupload/keystore.properties (storeFile, storePassword, keyAlias, keyPassword). Without that file
// release builds fall back to the debug key, as before. Play re-signs the app with its own app signing key.
const { withAppBuildGradle } = require('expo/config-plugins');

const MARK = '// with-play-upload-key';

const block = `
${MARK}
def playUpload = new Properties()
def playUploadFile = new File(System.getProperty('user.home'), '.playupload/keystore.properties')
if (playUploadFile.exists()) {
    playUploadFile.withInputStream { playUpload.load(it) }
    android.signingConfigs.create('playUpload') {
        storeFile new File(playUploadFile.parentFile, new File(playUpload.getProperty('storeFile')).name)
        storePassword playUpload.getProperty('storePassword')
        keyAlias playUpload.getProperty('keyAlias')
        keyPassword playUpload.getProperty('keyPassword')
    }
    android.buildTypes.release.signingConfig = android.signingConfigs.playUpload
}
`;

module.exports = (config) =>
  withAppBuildGradle(config, (c) => {
    if (!c.modResults.contents.includes(MARK)) c.modResults.contents += block;
    return c;
  });
