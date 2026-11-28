// Mock-only regression: enables source in an isolated function, never edits actual flags.
import {readFile} from 'node:fs/promises';
const clean=s=>s.replace(/^import .*;$/gm,'').replace(/export /g,'');
const read=async p=>clean(await readFile(new URL(p,import.meta.url),'utf8'));
const auth=(await read('registration-auth.mjs')).replace('REGISTRATION_ENABLED = false','REGISTRATION_ENABLED = true');
const page=await read('registration-page.mjs');
const verify=await read('registration-verify.mjs');
async function exercise(f){
const state={verified:false,verifications:0,activations:0,nav:[]};
const client={auth:{verifyOtp:async({email,token})=>{if(email!=="test@example.invalid"||token!=="123456")return {error:Error("invalid")};state.verified=true;state.verifications++;return {data:{session:{}}}},getUser:async()=>({data:{user:state.verified?{email_confirmed_at:"test",user_metadata:{trial_company_name:"Test Company",trial_contact_name:"Test Person"}}:{}}})},rpc:async(name,p)=>{if(!state.verified||name!=="provision_trial_company"||p.p_terms_version!=="t1"||p.p_privacy_version!=="p1"||p.p_accept_terms!==true||p.p_ack_privacy!==true||p.p_name!=="Test Company")throw Error("activation payload");state.activations++;return {data:"12345678-1234-1234-1234-123456789abc"}}};
function page(id,statusId,values){const handlers={},fieldset={disabled:true};const nodes={...values,[statusId]:{},[id]:{querySelector:()=>fieldset,reportValidity:()=>true,addEventListener:(n,h)=>handlers[n]=h}};return {document:{getElementById:k=>nodes[k]},nodes,fieldset,handlers};}
const check=(condition,message)=>{if(!condition)throw Error(message)};
const nav=x=>state.nav.push(x),captcha=async()=>"test-captcha",ev={preventDefault(){}};
const ac=page("activationForm","activationStatus",{company:{value:""},name:{value:""},acceptTerms:{checked:false},ackPrivacy:{checked:false}});
const opts={document:ac.document,client,legalVersions:{termsVersion:"t1",privacyVersion:"p1"}};
check(await f.bindActivationPage(opts)===false&&ac.fieldset.disabled,"unverified activation");
const v=page("verificationForm","verificationStatus",{email:{value:"test@example.invalid",reportValidity:()=>true},verificationCode:{value:"000000"},resendCode:{addEventListener(){}}});
check(f.bindVerificationPage({document:v.document,client,getCaptchaToken:captcha,navigate:nav}),"verify bind");
await v.handlers.submit(ev);check(!state.verified&&!v.fieldset.disabled&&v.nodes.verificationCode.value==="","invalid code retry");
v.nodes.verificationCode.value="123456";await v.handlers.submit(ev);await v.handlers.submit(ev);
check(state.verified&&state.verifications===1&&state.nav[0]==="activate.html"&&v.fieldset.disabled,"verify result");
check(await f.bindActivationPage(opts),"activation bind");
check(ac.nodes.company.value==="Test Company"&&ac.nodes.name.value==="Test Person","prefill");
await ac.handlers.submit(ev);check(!state.activations&&!ac.fieldset.disabled,"missing acceptance");
ac.nodes.acceptTerms.checked=true;ac.nodes.ackPrivacy.checked=true;await ac.handlers.submit(ev);await ac.handlers.submit(ev);
check(state.activations===1&&ac.fieldset.disabled&&ac.nodes.activationStatus.textContent.includes("workspace is ready"),"activation result");
return state;
}
const result=await new Function(auth+'\n'+page+'\n'+verify+'\n'+exercise.toString()+'\nreturn exercise({bindVerificationPage,bindActivationPage});')();
console.log('PASS: mock verification and activation',result);
