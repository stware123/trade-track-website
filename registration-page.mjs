// Dormant form adapter. No client creation or network calls on import.
import {REGISTRATION_ENABLED,registerTrial,activateTrial} from './registration-auth.mjs';
export function bindRegistrationPage(options){
  if(!REGISTRATION_ENABLED)return false;
  const {document,client,getCaptchaToken,redirectUrl,navigate}=options;
  const form=document.getElementById('registrationForm'),status=document.getElementById('registrationStatus');
  const fieldset=form?.querySelector('fieldset');
  if(!form||!status||!fieldset||!client||typeof getCaptchaToken!=='function'||typeof navigate!=='function')return false;
  const value=id=>document.getElementById(id)?.value||'';
  let busy=false,complete=false;
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(busy||complete||!form.reportValidity())return;
    busy=true;
    const details={company:value('company'),fullName:value('name'),email:value('email'),password:value('password'),acceptedTerms:document.getElementById('acceptTerms')?.checked===true,acknowledgedPrivacy:document.getElementById('ackPrivacy')?.checked===true};
    fieldset.disabled=true;
    try{
      const captchaToken=await getCaptchaToken();
      const result=await registerTrial({client,...details,captchaToken,redirectUrl});
      status.textContent=result.message;
      navigate('verify.html');
      complete=true;
    }catch{status.textContent='Registration could not be completed. Check your details and retry.';}
    finally{document.getElementById('password').value='';if(!complete)fieldset.disabled=false;busy=false;}
  });
  fieldset.disabled=false;
  return true;
}
export async function bindActivationPage(options){
  if(!REGISTRATION_ENABLED)return false;
  const {document,client,legalVersions}=options;
  const form=document.getElementById('activationForm'),status=document.getElementById('activationStatus');
  const fieldset=form?.querySelector('fieldset');
  if(!form||!status||!fieldset||!client)return false;
  if(typeof legalVersions?.termsVersion!=='string'||!legalVersions.termsVersion.trim()||typeof legalVersions?.privacyVersion!=='string'||!legalVersions.privacyVersion.trim()){status.textContent='Approved legal notices are not available.';return false;}
  const accept=document.getElementById('acceptTerms'),privacy=document.getElementById('ackPrivacy');
  if(!accept||!privacy)return false;
  const {termsVersion,privacyVersion}=legalVersions;
  accept.checked=false;privacy.checked=false;
  const {data,error}=await client.auth.getUser();
  if(error||!data?.user?.email_confirmed_at){status.textContent='Verify your email and sign in first.';return false;}
  const company=document.getElementById('company'),person=document.getElementById('name');
  if(!company||!person)return false;
  company.value=String(data.user.user_metadata?.trial_company_name||'').slice(0,160);
  person.value=String(data.user.user_metadata?.trial_contact_name||'').slice(0,160);
  let busy=false,complete=false;
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(busy||complete||!form.reportValidity())return;
    busy=true;fieldset.disabled=true;
    try{
      const id=await activateTrial({client,company:company.value,fullName:person.value,termsVersion,privacyVersion,acceptedTerms:accept.checked===true,acknowledgedPrivacy:privacy.checked===true});
      if(typeof id!=='string'||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))throw Error('Activation response unavailable');
      complete=true;
      status.textContent='Your workspace is ready. Sign in to the TradeTrack application with your verified email.';
    }catch{status.textContent='Activation could not be completed. Retry or contact TradeTrack support.';fieldset.disabled=false;}
    finally{busy=false;}
  });
  status.textContent='Confirm your company and contact details to activate your trial.';
  fieldset.disabled=false;
  return true;
}
