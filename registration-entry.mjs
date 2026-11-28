// Closed browser entry. Provider adapters are intentionally absent until configured.
// No external SDK, network access, credentials or storage on the disabled path.
import {REGISTRATION_ENABLED} from './registration-auth.mjs';
import {PREVIEW_CONFIG,startRegistrationPreview} from './registration-bootstrap.mjs';
export async function mountRegistrationPage(options){
  if(!REGISTRATION_ENABLED||!PREVIEW_CONFIG.enabled)return false;
  const {document,location,createClient,getCaptchaToken}=options;
  if(typeof createClient!=='function'||typeof getCaptchaToken!=='function')return false;
  return startRegistrationPreview({document,location,createClient,getCaptchaToken});
}
if(typeof document!=='undefined'&&typeof window!=='undefined'){
  // Deployment must explicitly supply reviewed provider adapters before enabling.
  void mountRegistrationPage({document,location:window.location}).catch(()=>{
    for(const id of ['registrationStatus','verificationStatus','activationStatus']){
      const status=document.getElementById(id);
      if(status)status.textContent='Registration preview unavailable. Please contact TradeTrack.';
    }
    for(const fieldset of document.querySelectorAll('form fieldset'))fieldset.disabled=true;
  });
}
