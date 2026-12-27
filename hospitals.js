// District administration snapshots. Only institutional contacts, no personal numbers.
const districts67=[
 ['Coimbatore','coimbatore',[
 ['Coimbatore Medical College Hospital','Trichy Road','641018','0422-2301393'],
 ['ESI Medical College Hospital','Singanallur','641015','0422-2574391'],
 ['Government Hospital','Mettupalayam','641301','04254-222027'],
 ['Government Hospital','Pollachi','642001','04259-229322'],
 ['Government Hospital','Valparai','642127','04253-222533']]],
 ['Tiruppur','tiruppur',[
 ['Government Hospital','Avinashi','641654',''],
 ['Government Hospital','Dharapuram','638656','04258-220226'],
 ['Government Headquarters Hospital','Tiruppur','641604','0421-2422201'],
 ['Government Hospital','Jallipatti','642112','']]],
 ['Erode','erode',[
 ['Government Hospital','Bhavani','638301','04256-230333'],
 ['Government Hospital','EVN Road, Erode','638009','0424-2253676'],
 ['Government Hospital','Gobichettipalayam','638452','04285-222053'],
 ['Government Hospital','Sathyamangalam','638401','04295-220239']]],
 ['The Nilgiris','nilgiris',[
 ['Government Hospital','Pandalur','','04262-220184'],
 ['Government Hospital','Gudalur','643212','04262-296366'],
 ['Government Hospital','Ooty','643001','0423-2442712']]]
]
function hospitals67(host,district,region){
 const norm=s=>String(s).toLowerCase().replace(/^the |\s+/g,'')
 let idx=norm(region)==='tamilnadu'?districts67.findIndex(([d])=>norm(d)===norm(district)):-1
 host.innerHTML='<h3>District hospital directory</h3><p>Offline · Selected Tamil Nadu listings checked against district websites on 21 Dec 2026. Confirm services by phone. These are district listings, not distance results.</p><label>Browse district<select aria-label="Hospital district"><option value="-1">Choose a covered district</option>'+districts67.map(([name],i)=>'<option value="'+i+'">'+name+'</option>').join('')+'</select></label><label>Hospital, locality or PIN<input type="search" autocomplete="off"></label><p role="status"></p><div class="records67"></div><a target="_blank" rel="noopener noreferrer" href="https://hfr.abdm.gov.in/">National Health Facility Registry ↗</a>'
 const select=host.querySelector('select'),input=host.querySelector('input'),list=host.querySelector('.records67'),status=host.querySelector('[role=status]')
 select.value=String(idx)
 function draw(){
 list.replaceChildren()
 const current=districts67[+select.value]
 if(!current){status.textContent='No district selected. Offline coverage is limited to four districts.';return}
 const [name,slug,rows]=current
 const matches=rows.filter(row=>row.join(' ').toLowerCase().includes(input.value.trim().toLowerCase()))
 status.textContent=(idx===+select.value?'Selected village district':'Browsing another district')+' · '+matches.length+' of '+rows.length+' listed'
 for(const [title,town,pin,phone] of matches){
 const item=document.createElement('article')
 const heading=document.createElement('strong');heading.textContent=title
 item.append(heading,document.createTextNode([town,pin].filter(Boolean).join(' · ')))
 if(phone){const tel=document.createElement('a');tel.href='tel:+91'+phone.slice(1).replace('-','');tel.textContent=phone;item.append(tel)}
 const map=document.createElement('a');map.href='https://www.google.com/maps/search/?api=1&query='+encodeURIComponent([title,town,name,'Tamil Nadu',pin].join(' '));map.rel='noopener noreferrer';map.target='_blank';map.textContent='Search map ↗';item.append(map)
 list.append(item)
 }
 const link=document.createElement('a');link.href='https://'+slug+'.nic.in/public-utility-category/hospitals/';link.target='_blank';link.rel='noopener noreferrer';link.textContent=name+' district source ↗';list.append(link)
 }
 select.onchange=()=>{input.value='';draw()};input.oninput=draw;draw()
}
