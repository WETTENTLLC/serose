import React, { useMemo, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { ArrowRight, BedDouble, CarFront, Check, Crown, HeartHandshake, Home, Mail, MapPin, Menu, MessageCircle, Mountain, Music2, PartyPopper, ShieldCheck, Sparkles, Trophy, Utensils, X } from 'lucide-react'
import './styles.css'
import { SEROSE_CONFIG } from './config'

const assetUrl = (fileName) => `${import.meta.env.BASE_URL}${fileName}`

const experiences = [
  { icon: PartyPopper, title: 'Bachelor & Bachelorette', copy: 'Curated group celebrations built around your pace, interests and budget.' },
  { icon: Music2, title: 'Nightlife Experiences', copy: 'One stop or four. Tell us your vibe and we help shape the night.' },
  { icon: Trophy, title: 'Golf & Day Experiences', copy: 'Golf, brunch, resort days, city outings and custom daytime plans.' },
  { icon: MapPin, title: 'Reno City Experiences', copy: 'A local-first way to experience Reno without guessing where to start.' },
  { icon: CarFront, title: 'Transportation Coordination', copy: 'We coordinate with properly licensed transportation providers when requested.' },
  { icon: Crown, title: 'VIP Concierge Planning', copy: 'Reservations, itineraries, group coordination and personalized recommendations.' },
]
const clubPlans = [
  { n:1, title:'ONE STOP', sub:'One destination. Settle in and enjoy the night.', time:'Focused' },
  { n:2, title:'TWO STOPS', sub:'Start polished. Finish with more energy.', time:'Balanced' },
  { n:3, title:'THREE STOPS', sub:'Experience multiple sides of Reno nightlife.', time:'Full Night' },
  { n:4, title:'FOUR STOPS', sub:'The complete club-hopping experience.', time:'All Out' },
]
const vibes = ['Luxury','Hip-Hop / R&B','Dance','Latin','Lounge','Mixed','Surprise Us']
const occasions = ['Bachelor Party','Bachelorette Party','Birthday','Couples Night','Friends Trip','Corporate Group','Vacation','Catering / Food Service','Home / Apartment Cleaning','Airbnb Turnover Cleaning','Special Occasion','Other']
const budgets = ['$75–$125','$125–$200','$200–$300','$300–$500','$500+']
const dayExperiences = ['Golf','Brunch','Pool / Resort Day','Spa','Shopping','Lake Tahoe','Outdoor Activities','Dining','City Exploration','Casino Experience','Special Event','Custom Activity']

function SectionTitle({eyebrow,title,copy}) {
  return <div className="section-title"><span className="eyebrow">{eyebrow}</span><h2>{title}</h2>{copy&&<p>{copy}</p>}</div>
}

function App(){
  const [menuOpen,setMenuOpen]=useState(false)
  const [clubs,setClubs]=useState(2)
  const [vibe,setVibe]=useState('Luxury')
  const [occasion,setOccasion]=useState('Bachelorette Party')
  const [budget,setBudget]=useState('$200–$300')
  const [transport,setTransport]=useState(true)
  const [vip,setVip]=useState(true)
  const [dayPlans,setDayPlans]=useState([])
  const [golf,setGolf]=useState('Maybe')
  const [dinner,setDinner]=useState('Maybe')
  const [submitted,setSubmitted]=useState(false)
  const [submitError,setSubmitError]=useState('')
  const [requestType,setRequestType]=useState('Experience Planning')
  const [contactOpen,setContactOpen]=useState(false)
  const [contactStatus,setContactStatus]=useState('')
  const [contactError,setContactError]=useState('')
  const isExperiencePlanning=requestType==='Experience Planning'
  const selectedClub=useMemo(()=>clubPlans.find(p=>p.n===clubs),[clubs])
  const scrollTo=(id)=>{document.getElementById(id)?.scrollIntoView({behavior:'smooth'});setMenuOpen(false)}
  const handleSubmit=async(e)=>{
    e.preventDefault()
    const form=e.currentTarget
    setSubmitError('')
    setSubmitted('sending')
    const formValues=Object.fromEntries(new FormData(form).entries())
    const requestFields={
      ...formValues,
      notes:[`Request type: ${requestType}`,formValues.notes].filter(Boolean).join('\n\n'),
      nightlifeExperience:`${clubs} ${clubs===1?'Club':'Clubs'}`,
      preferredVibe:vibe,
      occasion,
      budgetPerPerson:budget,
      transportationNeeded:transport?'Yes':'No',
      vipTableInterest:vip?'Yes':'No',
      daytimeExperiences:dayPlans.join(', ') || 'None selected',
      golfInterest:golf,
      dinnerInterest:dinner,
      ageAcknowledgment:'Yes',
      privacyConsent:'Yes',
      serviceAvailabilityAcknowledgment:'Yes',
      guestConductAgreement:'Yes',
    }
    if(!SEROSE_CONFIG.googleFormAction && !SEROSE_CONFIG.formEndpoint){
      setSubmitted('setup')
      setTimeout(()=>setSubmitted(false),7000)
      return
    }
    try{
      if(SEROSE_CONFIG.googleFormAction){
        const data=new URLSearchParams()
        Object.entries(SEROSE_CONFIG.googleFormEntries).forEach(([field,entry])=>{
          if(!entry || requestFields[field] === undefined) return
          if(field==='date' && /^\d{4}-\d{2}-\d{2}$/.test(String(requestFields[field]))){
            const [year,month,day]=String(requestFields[field]).split('-')
            data.append(`${entry}_year`,year)
            data.append(`${entry}_month`,month)
            data.append(`${entry}_day`,day)
            return
          }
          data.append(entry,String(requestFields[field]))
        })
        await fetch(SEROSE_CONFIG.googleFormAction,{method:'POST',body:data,mode:'no-cors'})
      }else{
        const data=new FormData()
        Object.entries(requestFields).forEach(([field,value])=>data.append(field,String(value)))
        const res=await fetch(SEROSE_CONFIG.formEndpoint,{method:'POST',body:data,headers:{Accept:'application/json'}})
        if(!res.ok) throw new Error('Submit failed')
      }
      setSubmitted('sent')
      form.reset()
      setTimeout(()=>setSubmitted(false),7000)
    }catch(err){
      setSubmitError(err instanceof Error ? err.message : 'The request could not be sent.')
      setSubmitted('error')
      setTimeout(()=>setSubmitted(false),7000)
    }
  }

  const handleContactSubmit=async(e)=>{
    e.preventDefault()
    const form=e.currentTarget
    const values=Object.fromEntries(new FormData(form).entries())
    setContactError('')
    setContactStatus('sending')
    try{
      if(!SEROSE_CONFIG.contactFormEndpoint) throw new Error('The contact email service is not configured yet.')
      const response=await fetch(SEROSE_CONFIG.contactFormEndpoint,{
        method:'POST',
        headers:{'Content-Type':'application/json','Accept':'application/json'},
        body:JSON.stringify({name:values.name,email:values.email,message:values.message,_replyto:values.email,_subject:'New SEROSE website contact request',_template:'table',_honey:values._honey || ''}),
      })
      const result=await response.json()
      if(!response.ok || result.success===false || result.success==='false') throw new Error(result.message || 'The message could not be delivered.')
      setContactStatus('sent')
      form.reset()
    }catch(err){
      setContactError(err instanceof Error ? err.message : 'Please email SEROSE directly.')
      setContactStatus('error')
    }
  }

  return <div className="site-shell">
    <header className="nav-wrap"><div className="container nav">
      <button className="brand" onClick={()=>scrollTo('home')} aria-label="SEROSE home"><img className="logo-img" src={assetUrl('serose-logo.png')} alt="SEROSE"/><small>EXPERIENCES BEYOND ORDINARY</small></button>
      <nav className={menuOpen?'nav-links open':'nav-links'}>
        {[[ 'experiences','Experiences'],['services','Lifestyle Services'],['night','Build Your Night'],['reno','Reno'],['how','How It Works'],['about','About']].map(([id,label])=><button key={id} onClick={()=>scrollTo(id)}>{label}</button>)}
      </nav>
      <button className="plan-btn desktop" onClick={()=>scrollTo('plan')}>Plan Your Experience <ArrowRight size={16}/></button>
      <button className="mobile-menu" onClick={()=>setMenuOpen(v=>!v)} aria-label="menu">{menuOpen?<X/>:<Menu/>}</button>
    </div></header>

    <main>
      <section id="home" className="hero">
        <div className="container hero-grid">
          <div className="hero-copy">
          <span className="eyebrow"><MapPin size={15}/> RENO, NEVADA</span>
          <h1>NEVADA NIGHTS,<br/><em>ELEVATED.</em></h1>
          <p>Curated nightlife, group celebrations, golf outings, city experiences and VIP-style hospitality throughout Reno and select Nevada destinations.</p>
          <div className="hero-actions">
            <button className="btn-primary" onClick={()=>scrollTo('night')}>Build Your Night <ArrowRight size={18}/></button>
            <button className="btn-secondary" onClick={()=>scrollTo('experiences')}>Explore Experiences</button>
          </div>
          <div className="trust-row"><span><ShieldCheck/> Professional</span><span><HeartHandshake/> Hospitality-first</span><span><Sparkles/> Custom planned</span></div>
          </div>
          <div className="hero-card-wrap">
            <div className="hero-photo-card">
              <img src={assetUrl('reno-nightlife.jpg')} alt="Reno nightlife experience"/>
              <div className="photo-shade"></div>
              <div className="photo-copy"><span>RENO AFTER DARK</span><strong>Good People.<br/>Great Nights.</strong></div>
            </div>
            <div className="hero-card">
              <div className="rose-orbit"><img className="rose-mark" src={assetUrl('serose-logo.png')} alt="SEROSE rose mark"/></div><span className="mini-label">THE SEROSE EXPERIENCE</span>
              <h3>People. Places.<br/>Possibilities.</h3>
                  <div className="mini-grid"><div><Music2/><span>Nightlife</span></div><div><Trophy/><span>Golf</span></div><div><Mountain/><span>Day Trips</span></div><div><CarFront/><span>Transport</span></div></div>
              <div className="card-note">Good people. Great places. Unforgettable nights.</div>
            </div>
          </div>
        </div>
      </section>

      <section id="experiences" className="section dark-section"><div className="container">
        <SectionTitle eyebrow="WHAT WE CREATE" title="Your Trip. Your Pace. Your Experience." copy="SEROSE is built around the experience you want — not a one-size-fits-all package."/>
        <div className="experience-grid">{experiences.map(({icon:Icon,title,copy})=><article className="experience-card" key={title}>
          <div className="icon-box"><Icon/></div><h3>{title}</h3><p>{copy}</p><button onClick={()=>scrollTo(title.includes('Nightlife')?'night':'plan')}>Explore <ArrowRight size={15}/></button>
        </article>)}</div>
      </div></section>

      <section id="services" className="section lifestyle-section"><div className="container">
        <SectionTitle eyebrow="LIFESTYLE SERVICES" title="More Ways SEROSE Can Take Care of the Details." copy="Beyond outings and concierge planning, SEROSE also offers food catering and cleaning services for homes, apartments and short-term rentals. Tell us what you need and we’ll follow up about scope, availability and pricing."/>
        <div className="experience-grid">
          <article className="experience-card"><div className="icon-box"><Utensils/></div><h3>Food Catering</h3><p>Food catering for celebrations, private gatherings, group events and special occasions. Menus, guest counts, service details and pricing are confirmed with you before booking.</p><button onClick={()=>{setRequestType('Food Catering & Event Service');setOccasion('Catering / Food Service');scrollTo('plan')}}>Request Catering <ArrowRight size={15}/></button></article>
          <article className="experience-card"><div className="icon-box"><Home/></div><h3>Home & Apartment Cleaning</h3><p>Cleaning services for houses and apartments. Share the property size, type of cleaning requested and preferred schedule so SEROSE can review the job and provide a quote.</p><button onClick={()=>{setRequestType('Home & Apartment Cleaning');setOccasion('Home / Apartment Cleaning');scrollTo('plan')}}>Request Cleaning <ArrowRight size={15}/></button></article>
          <article className="experience-card"><div className="icon-box"><BedDouble/></div><h3>Airbnb & Rental Turnovers</h3><p>Turnover cleaning for Airbnb and other short-term rental properties between guest stays. Service scope and timing are arranged with the property owner or manager.</p><button onClick={()=>{setRequestType('Airbnb / Short-Term Rental Cleaning');setOccasion('Airbnb Turnover Cleaning');scrollTo('plan')}}>Request Turnover Service <ArrowRight size={15}/></button></article>
        </div>
      </div></section>

      <section id="night" className="section planner-section"><div className="container">
        <SectionTitle eyebrow="SIGNATURE EXPERIENCE" title="Build Your Night" copy="One stop or four — tell us how you want the night to feel, and we’ll build the plan around your group."/>
        <div className="notice-band"><ShieldCheck/><div><strong>Nightlife rules apply.</strong><p>Nightlife experiences involving 21+ venues require valid government-issued identification. Individual venue age rules apply. Admission is never guaranteed and remains subject to venue capacity, dress code, security policies and management discretion.</p></div></div>
        <div className="club-grid">{clubPlans.map(plan=><button key={plan.n} onClick={()=>setClubs(plan.n)} className={clubs===plan.n?'club-card active':'club-card'}>
          <div className="club-num">0{plan.n}</div><span className="club-time">{plan.time}</span><h3>{plan.title}</h3><p>{plan.sub}</p>
          <span className="select-state">{clubs===plan.n?<><Check size={15}/> Selected</>:'Select experience'}</span>
        </button>)}</div>
        <div className="planner-panel">
          <div><span className="field-label">WHAT'S YOUR VIBE?</span><div className="chips">{vibes.map(v=><button key={v} className={vibe===v?'chip active':'chip'} onClick={()=>setVibe(v)}>{v}</button>)}</div></div>
          <div className="summary-card"><span>YOUR NIGHT</span><h3>{selectedClub.title}</h3><p>{vibe} • {selectedClub.time}</p><button className="btn-primary full" onClick={()=>scrollTo('plan')}>Continue Planning <ArrowRight size={17}/></button></div>
        </div>
      </div></section>

      <section id="reno" className="section reno-section"><div className="container split">
        <div><SectionTitle eyebrow="LOCAL KNOWLEDGE" title="Experience Reno Without Guessing." copy="From daytime outings to nightlife, SEROSE helps groups create a smooth itinerary based on the type of trip they actually want."/>
          <div className="feature-list"><div><Check/> Downtown & Midtown experiences</div><div><Check/> Golf, brunch and day plans</div><div><Check/> Nightlife and lounge planning</div><div><Check/> Lake Tahoe add-on experiences</div><div><Check/> Group-friendly itineraries</div></div>
          <button className="btn-secondary light" onClick={()=>scrollTo('plan')}>Plan A Reno Experience</button>
        </div>
        <div className="reno-art"><div className="mountain-line">⛰</div><div className="reno-sign">RENO</div><div className="reno-sub">THE BIGGEST LITTLE CITY</div></div>
      </div></section>

      <section id="how" className="section dark-section"><div className="container">
        <SectionTitle eyebrow="SIMPLE BY DESIGN" title="How SEROSE Works"/>
        <div className="steps">{[
          ['01','Tell us the occasion','Choose your group, date and the kind of trip you want.'],
          ['02','Choose the experience','Nightlife, golf, city plans, day activities or a mix.'],
          ['03','Set your preferences','Group size, budget, transportation, VIP interest and vibe.'],
          ['04','We shape the plan','SEROSE creates a personalized itinerary around your request.'],
          ['05','Confirm & enjoy','Finalize the details, then show up ready to enjoy Reno.'],
        ].map(([n,t,c])=><div className="step" key={n}><span>{n}</span><h3>{t}</h3><p>{c}</p></div>)}</div>
      </div></section>

      <section id="about" className="section about-section"><div className="container split">
        <div className="about-copy"><SectionTitle eyebrow="ABOUT SEROSE" title="Hospitality First. Always Professional." copy="SEROSE is a social-experience and concierge brand focused on curated group outings, hospitality, nightlife planning and local experiences."/>
          <p>SEROSE hosts and concierges are there to help coordinate, guide and improve the guest experience. SEROSE does not offer sexual services and is not an escort service.</p>
          <p>Venue admission, alcohol service, reservations and transportation remain subject to each venue, licensed provider and applicable law.</p>
        </div>
        <div className="values-card"><ShieldCheck size={34}/><h3>Professional Standards</h3><ul><li><Check/> Clear expectations</li><li><Check/> Respectful guest conduct</li><li><Check/> Licensed providers where required</li><li><Check/> No sexual services</li><li><Check/> Venue policies always apply</li></ul></div>
      </div></section>

      <section id="standards" className="section standards-section"><div className="container">
        <SectionTitle eyebrow="PROFESSIONAL STANDARDS" title="Hospitality, Not Access." copy="SEROSE is a hospitality, concierge and social-experience company. SEROSE Experience Hosts assist with itinerary coordination, guest support, reservations, venue communication and group logistics. SEROSE does not offer prostitution or sexual services."/>
        <div className="standards-grid">
          <article><span className="eyebrow">EXPERIENCE HOSTS</span><h3>Professional Guest Support</h3><p>SEROSE Experience Hosts are hospitality professionals who may assist with check-in, itinerary timing, venue communication, reservations, group organization and guest support.</p></article>
          <article><span className="eyebrow">STANDARD HOSTING</span><h3>Public Or Commercial Settings</h3><p>Standard SEROSE hosting and concierge services take place in public or commercial hospitality settings. Standard host services do not include private hotel-room or residential companionship.</p></article>
          <article><span className="eyebrow">BOUNDARIES</span><h3>Respect Is Required</h3><p>Guests must treat SEROSE staff, hosts, venue employees, drivers and other guests respectfully. Harassment, threats, unwanted touching, sexual solicitation or unsafe conduct may end the experience immediately.</p></article>
          <article><span className="eyebrow">HOST SAFETY</span><h3>Assignments Can End</h3><p>SEROSE may end an assignment at any time if staff reasonably believe the environment has become unsafe, threatening or inappropriate.</p></article>
        </div>
        <div className="jurisdiction-note"><strong>Service-area limits</strong><p>Services are available only where permitted by applicable state and local law. Service availability may vary by city, county, venue and activity. Reno, Sparks and unincorporated Washoe County may have different requirements.</p></div>
      </div></section>

      <section id="private-entertainment" className="section private-section"><div className="container split">
        <div><SectionTitle eyebrow="SEPARATE REQUEST PATH" title="Private Entertainment — Available by Request" copy="Private entertainment requests are reviewed individually and may only be confirmed where the performer, venue and activity comply with applicable licensing and local requirements."/>
          <p className="private-copy">Private entertainment is not included in standard nightlife packages or the Build Your Night flow. A request is not an approval or booking. The performer, property owner, venue, licensing requirements and local jurisdiction must all be considered before anything is confirmed.</p>
          <button className="btn-primary" onClick={()=>{setRequestType('Private Entertainment — Manual Review');scrollTo('plan')}}>Submit A Review Request <ArrowRight size={18}/></button>
        </div>
        <div className="private-boundary"><ShieldCheck size={32}/><h3>Reviewed Separately</h3><p>No sexual services are offered. SEROSE will decline requests that cannot be lawfully and safely provided.</p></div>
      </div></section>

      <section id="plan" className="section form-section"><div className="container">
        <SectionTitle eyebrow="START HERE" title="Plan Your SEROSE Experience" copy="Tell us what you want. We’ll use this to shape the right experience for your group."/>
        <div className="payment-policy-card">
          <div><span className="eyebrow">BOOKING & PAYMENT</span><h3>$200 Non-Refundable Deposit</h3><p>A $200 deposit is required to secure an approved appointment or scheduled service. All deposits and remaining payments are made through Cash App <strong>$Rlifestyle333</strong>. Please wait for written confirmation and payment instructions before sending money.</p><p>If you miss your appointment, you may rebook once within 12 months of the original appointment date, subject to availability. Your original deposit may be applied to that one replacement appointment.</p></div>
          <a className="cashapp-link" href="https://cash.app/$Rlifestyle333" target="_blank" rel="noreferrer">Open Cash App <ArrowRight size={16}/></a>
        </div>
        <form className="plan-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <label className="full-span"><span>What are you contacting SEROSE about?</span><select value={requestType} onChange={e=>{const next=e.target.value;setRequestType(next);if(next==='Food Catering & Event Service')setOccasion('Catering / Food Service');else if(next==='Home & Apartment Cleaning')setOccasion('Home / Apartment Cleaning');else if(next==='Airbnb / Short-Term Rental Cleaning')setOccasion('Airbnb Turnover Cleaning');else if(next==='Experience Planning')setOccasion('Bachelorette Party')}}><option>Experience Planning</option><option>Food Catering & Event Service</option><option>Home & Apartment Cleaning</option><option>Airbnb / Short-Term Rental Cleaning</option><option>Private Entertainment — Manual Review</option></select><small className="booking-note">Private entertainment inquiries are reviewed individually. Submitting a request does not confirm availability or approval.</small></label>
            <label><span>Name</span><input required name="name" placeholder="Your name"/></label>
            <label><span>Phone</span><input required name="phone" type="tel" placeholder="(775) 555-0000"/></label>
            <label><span>Email</span><input required name="email" type="email" placeholder="you@example.com"/></label>
            <label><span>Preferred Date</span><input required name="date" type="date"/></label>
            <label><span>Occasion / Service Type</span><select value={occasion} onChange={e=>setOccasion(e.target.value)}>{occasions.map(o=><option key={o}>{o}</option>)}</select></label>
            <label><span>Guest Count / Property Size</span><input name="groupSize" type="text" placeholder="e.g. 12 guests or 2 bedrooms"/></label>

            {isExperiencePlanning && <>
            <div className="field full-span"><span>Nightlife Experience</span><div className="compact-options">{clubPlans.map(p=><button type="button" key={p.n} onClick={()=>setClubs(p.n)} className={clubs===p.n?'compact active':'compact'}>{p.n} {p.n===1?'Club':'Clubs'}</button>)}</div></div>
            <div className="field full-span"><span>Preferred Vibe</span><div className="chips">{vibes.map(v=><button type="button" key={v} onClick={()=>setVibe(v)} className={vibe===v?'chip active':'chip'}>{v}</button>)}</div></div>
            <div className="field full-span"><span>Daytime Experiences</span><div className="chips">{dayExperiences.map(activity=><button type="button" key={activity} onClick={()=>setDayPlans(current=>current.includes(activity)?current.filter(item=>item!==activity):[...current,activity])} className={dayPlans.includes(activity)?'chip active':'chip'}>{dayPlans.includes(activity)&&<Check size={14}/>} {activity}</button>)}</div></div>
            <label><span>Budget Per Person</span><select value={budget} onChange={e=>setBudget(e.target.value)}>{budgets.map(b=><option key={b}>{b}</option>)}</select></label>
            <label><span>Golf Interest</span><select name="golfInterest" value={golf} onChange={e=>setGolf(e.target.value)}><option>Yes</option><option>No</option><option>Maybe</option></select></label>
            <label><span>Dinner Interest</span><select name="dinnerInterest" value={dinner} onChange={e=>setDinner(e.target.value)}><option>Yes</option><option>No</option><option>Maybe</option></select></label>
            <div className="toggle-stack">
              <button type="button" aria-pressed={transport} className={transport?'toggle on':'toggle'} onClick={()=>setTransport(v=>!v)}><CarFront/> Transportation Coordination <span>{transport?'YES':'NO'}</span></button>
              <button type="button" aria-pressed={vip} className={vip?'toggle on':'toggle'} onClick={()=>setVip(v=>!v)}><Crown/> VIP Interest <span>{vip?'YES':'NO'}</span></button>
            </div>
            </>}
            <label className="full-span"><span>Hotel / Event / Property Area</span><input name="hotel" placeholder="City, neighborhood or general area — no access codes, please"/></label>
            <label className="full-span"><span>Special Requests</span><textarea name="notes" rows="5" placeholder="Tell us what you need, the property or event details, timing, and anything else we should know."/></label>
          </div>
          <div className="consent-block">
            {isExperiencePlanning && <label className="consent"><input required type="checkbox" name="ageAcknowledgment"/><span>I understand that nightlife venues may require guests to be 21+, valid government-issued ID, and compliance with each venue's entry rules.</span></label>}
            <label className="consent"><input required type="checkbox" name="privacyConsent"/><span>I agree that SEROSE may use the information I provide to respond to this service inquiry.</span></label>
            <label className="consent"><input required type="checkbox" name="serviceAvailabilityAcknowledgment"/><span>I understand that requested activities may be modified or declined based on venue policy, licensing requirements, local law or provider availability.</span></label>
            <label className="consent"><input required type="checkbox" name="guestConductAgreement"/><span>I agree to treat SEROSE staff, hosts, venue employees, drivers and other guests respectfully. Harassment, threats, unwanted touching, sexual solicitation or unsafe conduct are not allowed.</span></label>
            <p>Submitting a request does not create a confirmed booking, reservation, guarantee of admission, confirmed pricing, or guaranteed availability. SEROSE reviews each request for availability, legality, venue requirements and service fit before confirmation.</p>
          </div>
          {submitted==='sending'&&<div className="success sending" role="status">Sending your request to SEROSE...</div>}
          <div className="form-footer"><div className="request-summary"><span>REQUEST SUMMARY</span><strong>{requestType} • {isExperiencePlanning?`${occasion} • ${clubs} ${clubs===1?'Club':'Clubs'} • ${vibe}`:occasion}</strong></div><div className="submit-wrap"><button className="btn-primary submit" type="submit" disabled={submitted==='sending'}>{submitted==='sending'?'Sending...':<>Request My SEROSE Experience <ArrowRight size={18}/></>}</button><p className="booking-note">SEROSE provides professional hospitality and experience coordination. No sexual services are offered. Certain entertainment, transportation and venue services are provided only where legally permitted and properly licensed.</p></div></div>
          {submitted==='sent'&&<div className="success" role="status"><Check/> Your browser submitted the inquiry to the SEROSE Google Form. Google Forms does not provide a delivery receipt to this page, so this screen cannot independently verify that the response was recorded. If you need to confirm receipt, email <a href={`mailto:${SEROSE_CONFIG.contactEmail}`}>{SEROSE_CONFIG.contactEmail}</a>.</div>}
          {submitted==='setup'&&<div className="success setup"><Check/> The form is built and ready. Add the Google Form action and entry mappings in <b>src/config.js</b> to start receiving requests.</div>}
          {submitted==='error'&&<div className="success error" role="alert">We couldn't send the request. {submitError || 'Please try again or contact SEROSE directly.'}</div>}
        </form>
      </div></section>

      <section id="policies" className="section legal-strip"><div className="container legal-grid"><ShieldCheck/><div><strong>Professional social experiences only.</strong><p>SEROSE provides professional hospitality and experience coordination. No sexual services are offered. Certain entertainment, transportation and venue services are provided only where legally permitted and properly licensed.</p><p>Transportation is coordinated with properly authorized third-party providers. SEROSE does not operate as a passenger carrier unless separately licensed to do so. Alcohol is sold and served only by appropriately licensed venues or providers. SEROSE does not sell or serve alcohol as part of its concierge service.</p></div></div></section>
      <section className="section policy-section"><div className="container policy-grid">
        <article id="terms"><span className="eyebrow">TERMS</span><h3>Experience Requests</h3><p>A request is an inquiry only. SEROSE must confirm the itinerary, pricing, availability, venue requirements, and any third-party services before a booking exists. Guests remain responsible for truthful information, lawful conduct, venue rules, and charges accepted with confirmed providers.</p></article>
        <article id="privacy"><span className="eyebrow">PRIVACY</span><h3>Information You Provide</h3><p>SEROSE uses submitted contact and planning information to respond to inquiries, prepare recommendations, coordinate confirmed services, and communicate about requests. The main planning form sends information to Google Forms, where responses may be stored in the SEROSE Google account or a linked Google Sheet. The floating contact form sends messages through FormSubmit to the SEROSE contact inbox. Google and FormSubmit may process information under their own terms and privacy practices. Do not submit payment-card details, identification images, property access codes, health information, or other sensitive personal information through the website. SEROSE should restrict access to inquiry records and establish a retention period.</p></article>
        <article id="cancellation"><span className="eyebrow">CANCELLATION & DEPOSITS</span><h3>$200 Non-Refundable Booking Deposit</h3><p>A $200 non-refundable deposit is required to secure an approved appointment or scheduled service. The deposit is not refundable except where required by applicable law or a written exception from SEROSE. Any remaining balance and due date are confirmed in writing before the booking is finalized.</p></article>
        <article id="conduct"><span className="eyebrow">CONDUCT</span><h3>Respect Is Required</h3><p>Guests must behave respectfully and follow applicable law and venue policies. Harassment, threats, unwanted touching, sexual solicitation, illegal activity, or inappropriate conduct can end an experience without further coordination. SEROSE hosts are hospitality professionals and do not provide sexual services.</p></article>
        <article id="refunds"><span className="eyebrow">MISSED APPOINTMENTS & PAYMENTS</span><h3>One Rebooking Within 12 Months</h3><p>If a customer misses a confirmed appointment, SEROSE allows one opportunity to rebook within 12 months of the original appointment date, subject to availability. The original $200 deposit may be transferred once to that replacement appointment. A second missed appointment requires a new booking arrangement. All deposits and remaining payments are made through Cash App at $Rlifestyle333. Customers should only pay after receiving written confirmation and payment instructions from SEROSE.</p></article>
        <article id="host-conduct"><span className="eyebrow">HOST CONDUCT</span><h3>Professional Boundaries</h3><p>SEROSE hosts support hospitality experiences and must follow applicable law, venue policies, safety procedures and professional boundaries. Host services do not include sexual services.</p></article>
        <article id="transportation"><span className="eyebrow">TRANSPORTATION</span><h3>Third-Party Providers</h3><p>SEROSE does not operate as a passenger carrier unless separately licensed to do so. Transportation requested through SEROSE is coordinated with properly authorized third-party providers.</p></article>
        <article id="venue-admission"><span className="eyebrow">VENUE ADMISSION</span><h3>Venue Control</h3><p>Nightclub, lounge and venue admission is never guaranteed. Entry remains subject to capacity, dress code, age and identification requirements, security policies and management discretion.</p></article>
        <article id="alcohol"><span className="eyebrow">ALCOHOL</span><h3>Licensed Service Only</h3><p>Alcohol is sold and served only by appropriately licensed venues or providers. SEROSE does not sell or serve alcohol as part of its concierge service.</p></article>
        <article id="private-disclosure"><span className="eyebrow">PRIVATE ENTERTAINMENT</span><h3>Separate Review</h3><p>Private entertainment requests are reviewed individually and may only be confirmed where the performer, venue and activity comply with applicable licensing, venue rules and local law.</p></article>
        <article id="gratuity"><span className="eyebrow">GRATUITY</span><h3>Optional Hospitality Tip</h3><p>Gratuities for hospitality service are optional. A gratuity does not purchase additional, private, romantic or sexual services.</p></article>
        <article id="jurisdiction"><span className="eyebrow">JURISDICTION</span><h3>Location Matters</h3><p>Reno, Sparks and unincorporated Washoe County may have different rules. Services are available only where permitted by applicable state and local law.</p></article>
      </div></section>
    </main>

    <footer><div className="container footer-grid">
      <div><img className="logo-img footer-logo" src={assetUrl('serose-logo.png')} alt="SEROSE"/><p>Experiences Beyond Ordinary.</p></div>
      <div><strong>Explore</strong><button onClick={()=>scrollTo('experiences')}>Experiences</button><button onClick={()=>scrollTo('services')}>Lifestyle Services</button><button onClick={()=>scrollTo('night')}>Build Your Night</button><button onClick={()=>scrollTo('reno')}>Reno</button></div>
      <div><strong>Company</strong><button onClick={()=>scrollTo('about')}>About</button><button onClick={()=>scrollTo('standards')}>Professional Standards</button><button onClick={()=>scrollTo('private-entertainment')}>Private Entertainment</button><button onClick={()=>scrollTo('plan')}>Plan Your Experience</button><button onClick={()=>scrollTo('policies')}>Legal / Compliance</button><a className="contact-link" href={`mailto:${SEROSE_CONFIG.contactEmail}`}>{SEROSE_CONFIG.contactEmail}</a><span>SEROSE — Reno, Nevada</span><small>Legal entity and license information will be posted once finalized and verified.</small></div>
    </div><div className="container footer-bottom"><span>© 2026 SEROSE. All rights reserved.</span><span>Hospitality • Experiences • Concierge</span></div></footer>
    <div className="floating-contact">
      {contactOpen && <section className="contact-panel" aria-label="Contact SEROSE">
        <div className="contact-panel-head"><div><span className="eyebrow">WE'RE HERE TO HELP</span><h3>Contact SEROSE</h3></div><button type="button" className="contact-close" onClick={()=>{setContactOpen(false);setContactStatus('');setContactError('')}} aria-label="Close contact panel"><X/></button></div>
        <p className="contact-intro">Questions about a service or having trouble with the booking form? Send us a message.</p>
        <form className="contact-form" onSubmit={handleContactSubmit}>
          <label><span>Your Name</span><input required name="name" autoComplete="name" placeholder="Your name"/></label>
          <label><span>Your Email</span><input required name="email" type="email" autoComplete="email" placeholder="you@example.com"/></label>
          <label><span>How can we help?</span><textarea required name="message" rows="4" placeholder="Write your question or describe the issue..."/></label>
          <input className="contact-honeypot" type="text" name="_honey" tabIndex="-1" autoComplete="off" aria-hidden="true"/>
          <button className="btn-primary contact-send" type="submit" disabled={contactStatus==='sending'}>{contactStatus==='sending'?'Sending...':<>Send Message <Mail size={16}/></>}</button>
          {contactStatus==='sent'&&<p className="contact-result success" role="status">Your message was accepted by the email service. SEROSE can follow up at the email address you provided.</p>}
          {contactStatus==='error'&&<p className="contact-result error" role="alert">We couldn't send your message: {contactError} <a href={`mailto:${SEROSE_CONFIG.contactEmail}`}>Email us directly</a>.</p>}
        </form>
        <a className="contact-direct" href={`mailto:${SEROSE_CONFIG.contactEmail}?subject=${encodeURIComponent('SEROSE website question')}`}><Mail size={15}/> {SEROSE_CONFIG.contactEmail}</a>
      </section>}
      <button className="contact-launch" type="button" onClick={()=>setContactOpen(v=>!v)} aria-expanded={contactOpen} aria-label={contactOpen?'Close contact SEROSE':'Open contact SEROSE'}><MessageCircle size={20}/><span>{contactOpen?'Close':'Contact SEROSE'}</span></button>
    </div>
  </div>
}
createRoot(document.getElementById('root')).render(<App/>)
