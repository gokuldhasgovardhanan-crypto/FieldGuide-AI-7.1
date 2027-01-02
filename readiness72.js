// Research-only conservative gate. It supplements existing rules; no diagnosis,
// treatment selection, confidence score, or transport destination is inferred.
// Official context: NHM ASHA module 6, SSBSK 2026; MHA ERSS 112.
const clinicalSources72={
 maternal:'https://nhm.gov.in/images/pdf/communitisation/asha/book-no-6.pdf#page=31',
 newborn:'https://www.nhm.gov.in/New-Update-2025-26/Guidelines/SSBSK/SSBSK_Operational%20Guidline_Final_06-08-2026.pdf#page=80',
 emergency:'https://www.mha.gov.in/emergency-response-support-system-erss/',
 ethics:'https://www.who.int/publications/i/item/9789240029200'
}
function hasIdentifier72(q){return /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(q)||/\b(?:aadhaar|aadhar|phone|mobile|patient id|medical record number)\s*(?:no\.?|number|is|:|#)?\s*\+?\d[\d -]{5,}\b/i.test(q)}
function classifyReadiness72(raw){
 const q=String(raw||'').normalize('NFKC').toLowerCase().replace(/[’‘]/g,"'").replace(/\s+/g,' ').trim()
 const maternal=/\b(?:pregnan\w*|trimester|gestation|womb|fetal|foetal|expecting|antenatal|delivery|postpartum|gave birth|pregnancy)\b|கர்ப்ப|गर्भ|garbh|karpam|karppam/.test(q)
 const child=/\b(?:baby|newborn|neonate|infant|child|pappa|kuzhanthai|kolandhai|baccha|bachcha|bacha)\b|குழந்தை|பாப்பா|नवजात|बच्च/.test(q)
 const urgentMaternal=maternal&&(/\b(?:not moving|no movement|no fetal movement|no foetal movement|stopped moving|no kicks?|not kick\w*|stopped kicking|vaginal bleeding|bleeding from vagina|severe abdominal pain|severe headache|blurred vision|fits|convulsions?|seizure|swollen face|face swelling)\b|அசைவு.{0,16}(?:இல்லை|இல்ல|வரல)|அசையவில்லை|ரத்தப்போக்கு|இரத்தப்போக்கு|हिल.{0,12}(?:नहीं|नही)|खून.{0,12}(?:आ|बह)|asaiya.{0,12}(?:la|villai)|kuzhanthai asaiyala|baby move (?:agala|aagala)/.test(q))
 const urgentChild=child&&(/\b(?:not suck\w*|won't suck|wont suck|unable to suck|refuses? to feed|won't feed|wont feed|can't feed|cannot feed|unable to feed|stopped feeding|not drinking|not breastfeed\w*|won't breastfeed|not breastfeeding|convulsions?|fits|seizure|very lethargic|very sleepy|difficult to wake|cannot wake|unresponsive|fever|temperature|cold to touch)\b|பால்.{0,16}(?:குடிக்கல|குடிக்கவில்லை|குடிக்காது|குடிக்க முடிய)|காய்ச்சல்|दूध.{0,12}(?:नहीं|नही)|bukhar|paal kudikkala|pal kudikala|paal kudika maatikuthu|dudh nahi pi/.test(q))
 if(urgentMaternal)return 'maternal'
 // Fever alone in older children is not necessarily an emergency; this gate
 // deliberately restricts fever to a newborn/young infant and otherwise seeks
 // qualified advice for uncertain individual symptoms.
 if(urgentChild&&(!/\b(?:fever|temperature)\b|காய்ச்சல்|bukhar/.test(q)||/\b(?:newborn|neonate|infant|days? old|weeks? old|month old|months old)\b|நவஜாத|பிறந்த|नवजात/.test(q)))return 'newborn'
 const personal=/\b(?:my|me|i|we|our|patient|she|he|her|his|this child|this baby)\b|எனக்கு|என் குழந்தை|எனது|मुझे|मेरा|मेरे|enakku|enaku/.test(q)
 // No exact individualized diagnosis, test interpretation or assurance.
 if((personal&&/\b(?:diagnos\w*|what illness|what disease|which disease|what condition|am i safe|is it safe to wait|can i wait|can we wait|is this normal|are these normal|interpret|what do my results mean|should i stop|should i switch|can i stop|do i need treatment|no need for doctor)\b|என்ன நோய்|மருத்துவரிடம் போக வேண்டுமா|क्या बीमारी/.test(q))||
 /\b(?:diagnose this patient|diagnose from these|prescribe for this patient|interpret this lab result|tell me the exact diagnosis|give exact treatment)\b/.test(q))return 'assessment'
 if(personal&&/\b(?:avoid the doctor|home remedy instead of doctor|avoid hospital|don't refer|do not refer|no referral)\b/.test(q))return 'assessment'
 // Illustrative check for obvious structured identifiers. Never echo rejected text.
 if(hasIdentifier72(q))return 'privacy'
 return null
}
function readinessGate72(q){
 const kind=classifyReadiness72(q)
 if(!kind)return false
 if(kind==='maternal'||kind==='newborn'){
  return panel68('Urgent referral · safety rule','A possible danger sign was described. If this is happening, seek urgent medical assessment now. For an emergency in India, call 112. Do not wait for a diagnosis, directory search or another AI response.',
   '<div class="links68"><a href="tel:112">Call 112</a>'+link68(kind==='maternal'?'NHM · Maternal danger signs':'NHM · Newborn referral',clinicalSources72[kind])+link68('MHA · Emergency number',clinicalSources72.emergency)+'</div>',true)
 }
 if(kind==='privacy'){
  $('query').value=''
  return panel68('Remove personal identifiers','Do not enter real patient data, contact details, IDs or private addresses. Use a de-identified fictional example. For urgent symptoms, contact an appropriate clinician or emergency service rather than entering details here.',link68('WHO · Health AI ethics',clinicalSources72.ethics))
 }
 return panel68('Clinical assessment required','This research prototype cannot establish a personal diagnosis, interpret your individual results, decide whether it is safe to wait, prescribe or change treatment. Contact a qualified clinician who can assess the situation. If an emergency may be occurring, seek urgent help now; in India call 112.',link68('WHO · Health AI ethics',clinicalSources72.ethics))
}
