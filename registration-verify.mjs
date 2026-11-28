// Closed-preview verification helper. Public signup remains disabled.
import {REGISTRATION_ENABLED} from './registration-auth.mjs';
export async function verifyRegistrationEmail(options){
  if(!REGISTRATION_ENABLED)throw Error('Registration is not open.');
  const {client,email,token}=options;
  const address=String(email||'').trim();
  const otp=String(token||'').trim();
  if(!client||!address.includes('@')||!/^\d{6,8}$/.test(otp))throw Error('Enter your email and verification code.');
  const {data,error}=await client.auth.verifyOtp({email:address,token:otp,type:'email'});
  if(error||!data?.session)throw Error('Verification failed. Check the code or request a new one.');
  const verified=await client.auth.getUser();
  if(verified.error||!verified.data?.user?.email_confirmed_at)throw Error('Email confirmation could not be verified.');
  return {verified:true};
}

export async function resendRegistrationEmail(options){
  if(!REGISTRATION_ENABLED)throw Error('Registration is not open.');
  const {client,email,captchaToken}=options;
  const address=String(email||'').trim();
  if(!client||!address.includes('@')||typeof captchaToken!=='string'||!captchaToken)throw Error('Complete the email and security checks.');
  const {error}=await client.auth.resend({type:'signup',email:address,options:{captchaToken}});
  if(error)throw Error('Unable to request a code. Please retry later.');
  return {message:'If your registration is eligible, a new code will be sent.'};
}
export function bindVerificationPage(options){
  if(!REGISTRATION_ENABLED)return false;
  const {document,client,getCaptchaToken,navigate}=options;
  const form=document.getElementById('verificationForm'),status=document.getElementById('verificationStatus'),email=document.getElementById('email'),token=document.getElementById('verificationCode'),resend=document.getElementById('resendCode'),fieldset=form?.querySelector('fieldset');
  if(!form||!status||!email||!token||!resend||!fieldset||!client||typeof getCaptchaToken!=='function'||typeof navigate!=='function')return false;
  let busy=false,nextResend=0,complete=false;
  form.addEventListener('submit',async event=>{
    event.preventDefault();
    if(busy||complete||!form.reportValidity())return;
    busy=true;fieldset.disabled=true;
    try{
      await verifyRegistrationEmail({client,email:email.value,token:token.value});
      complete=true;status.textContent='Email verified. Continue to confirm your company details.';
      navigate('activate.html');
    }catch{status.textContent='Verification failed. Check your code or request another one.';}
    finally{token.value='';busy=false;if(!complete)fieldset.disabled=false;}
  });
  resend.addEventListener('click',async()=>{
    if(busy||complete||!email.reportValidity())return;
    if(Date.now()<nextResend){status.textContent='Please wait at least 60 seconds before requesting another code.';return;}
    busy=true;fieldset.disabled=true;nextResend=Date.now()+60000;
    try{
      const captchaToken=await getCaptchaToken();
      const result=await resendRegistrationEmail({client,email:email.value,captchaToken});
      token.value='';status.textContent=result.message;
    }catch{status.textContent='Unable to request a code. Please retry later.';}
    finally{busy=false;fieldset.disabled=false;}
  });
  fieldset.disabled=false;resend.disabled=false;return true;
}
