// Closed staging bootstrap. No automatic initialization or network calls.
import {REGISTRATION_ENABLED} from './registration-auth.mjs';
import {bindRegistrationPage,bindActivationPage} from './registration-page.mjs';
import {bindVerificationPage} from './registration-verify.mjs';
const STAGING_URL='https://jdxzfjjldbexdqyzssmc.supabase.co';
export const PREVIEW_CONFIG=Object.freeze({
  enabled:false,
  supabaseUrl:STAGING_URL,
  publicKey:'',
  approvedOrigin:'',
  approvedDirectory:'',
  smtpVerified:false,
  emailConfirmationVerified:false,
  captchaVerified:false,
  rateLimitsVerified:false,
  legalVersions:null
});
export async function startRegistrationPreview(options){
  if(!REGISTRATION_ENABLED||!PREVIEW_CONFIG.enabled)return false;
  const {document,location,createClient,getCaptchaToken}=options;
  const c=PREVIEW_CONFIG;
  if(c.supabaseUrl!==STAGING_URL||!c.publicKey||!c.approvedOrigin||!c.approvedDirectory||!c.smtpVerified||!c.emailConfirmationVerified||!c.captchaVerified||!c.rateLimitsVerified)return false;
  if(typeof c.legalVersions?.termsVersion!=='string'||!c.legalVersions.termsVersion.trim()||typeof c.legalVersions?.privacyVersion!=='string'||!c.legalVersions.privacyVersion.trim())return false;
  if(location.protocol!=='https:'||location.origin!==c.approvedOrigin||typeof createClient!=='function'||typeof getCaptchaToken!=='function')return false;
  const root=new URL(c.approvedDirectory,location.origin);
  if(root.origin!==location.origin||!root.pathname.endsWith('/')||root.search||root.hash)return false;
  const destinations=Object.fromEntries(['register.html','verify.html','activate.html'].map(name=>[name,new URL(name,root)]));
  const page=Object.keys(destinations).find(name=>destinations[name].pathname===location.pathname);
  if(!page)return false;
  // Caller supplies a reviewed public-key-only client factory and CAPTCHA adapter.
  const client=createClient(STAGING_URL,c.publicKey,{auth:{persistSession:true,storageKey:'tradetrack-registration-staging',detectSessionInUrl:false,autoRefreshToken:true}});
  const navigate=name=>{if(!Object.hasOwn(destinations,name))throw Error('Unexpected destination');location.assign(destinations[name].href);};
  if(page==='register.html')return bindRegistrationPage({document,client,getCaptchaToken,redirectUrl:destinations['activate.html'].href,navigate});
  if(page==='verify.html')return bindVerificationPage({document,client,getCaptchaToken,navigate});
  return bindActivationPage({document,client,legalVersions:c.legalVersions});
}
