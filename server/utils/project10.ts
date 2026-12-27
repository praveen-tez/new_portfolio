// Content of the ZORA travel-app case study served at /project_10/ (copied unchanged from the previous template).
// The page body, then the scripts that ran after the site scripts.
export const PROJECT_10_HTML = String.raw`<section class="hero section pt-80 pb-0">
      <div class="container">
        <img class="cs-cover-image" src="/assets/projects/tasks/zora/ZORA.png" alt="ZORA - Travel App Case Study"
          loading="lazy" />
        <div class="mw-760">
          <h1 class="cs-title" style="text-align: center;">ZORA - Travel App</h1>
          <div class="divider"></div>
        </div>
      </div>
    </section>

    <!-- content with sticky sidebar -->
    <div class="section container-with-sidebar">
      <div class="container two-column">
        <aside class="cs-sticky-sidebar" id="side-nav">
          <a class="cs-side-nav" href="#overview">Objective</a>
          <a class="cs-side-nav" href="#about">About ZORA</a>
          <a class="cs-side-nav" href="#research">Research</a>
          <a class="cs-side-nav" href="#approach">IA</a>
          <a class="cs-side-nav" href="#wireframe">Wireframes</a>
          <a class="cs-side-nav" href="#design">Design</a>
          <a class="cs-side-nav" href="#prototype">Prototype</a>
          <a class="cs-side-nav" href="#conclusion">Conclusion</a>

        </aside>


        <section>

          <!-- Overview -->
          <section id="overview" class="cs-offset-section">
            <div class="mw-760">
              <h2>🎯 Objective</h2>
              <div class="body-text">

                <div class="body-text">
                  <p>
                    To design a seamless travel experience for <span
                      style="color:#e63946; font-weight:600;">ZORA</span>,
                    a modern travel platform that allows users to discover, plan, and book trips effortlessly while
                    maintaining a social and human touch.
                  </p>
                </div>
              </div>

            </div>
          </section>

          <br>

          <!-- Role & Timeline -->
          <section id="about" class="cs-offset-section">
            <div class="mw-760">
              <h2>🧠 About ZORA</h2>
              <div class="body-text">


                <p><span style="color: #e63946; font-weight: 600;">ZORA </span> is an intelligent, social-first travel
                  platform designed to bring <span style="color: #e63946; font-weight: 600;">inspiration, planning,
                    and booking </span>into one smooth flow.
                  It helps users find authentic trips, generate <span style="color: #e63946; font-weight: 600;">AI
                    itineraries,</span> and connect through shared travel interests.</p>

                <blockquote style="border-radius: 6px; padding: 0; margin: 0;">
                  <span style="
                        background-color: #ba980122;
                        display: inline-block;
                        padding: 30px;
                        padding-left: 80px;
                        padding-right: 80px;
                        font-weight: 500;
                      ">
                    “Travel planning shouldn’t feel like work — <strong>ZORA</strong> makes it intuitive, fun, and
                    personal.”
                  </span>
                </blockquote>

              </div>


            </div>
          </section>

          <br>

          <!-- Research -->
          <section id="research" class="cs-offset-section">
            <div class="mw-760">
              <h2>🧱 Research & UX </h2>

              <!-- research -->
              <div>
                <div class="caption">RESEARCH GOALS</div>

                <ul>
                  <li>Identify how travelers find inspiration and plan trips.</li>
                  <li>Understand pain points with existing travel apps.</li>
                  <li>Evaluate trust and openness toward AI-generated travel planning.</li>
                </ul>

                <div class="caption">RESEARCH METHODS</div>

                <ul>
                  <li><strong>Google Form Survey:</strong> 20+ participants aged <span
                      style="font-family: 'Ovo';">22–35</span></li>
                  <li><strong>Competitive Benchmarking:</strong> Airbnb, MakeMyTrip, Booking.com </li>
                </ul>

                <br>

                <div class="mw-760">
                  <img class="cs-image" src="/assets/projects/tasks/zora/zora_travel_survey.png" alt="project_timeline"
                    loading="lazy" sizes="(max-width: 479px) 50vw, (max-width: 767px) 68vw, 650px" />
                </div>
              </div>

              <br><br>
              <div class="personas-section">
                <div class="caption">👥 PERSONAS</div>
                <p>Two distinct user types emerged from our research — each representing different travel mindsets and
                  goals.</p>

                <!-- Personas Carousel -->
                <div class="persona-carousel-wrapper">
                  <button class="carousel-btn prev"><i class="fa-solid fa-angle-left"></i></button>
                  <div class="persona-carousel">
                    <div class="carousel-container">
                      <div class="persona-card"><img src="/assets/projects/tasks/zora/zora_persona_1.png"
                          alt="Arjun – Budget Explorer"></div>
                      <div class="persona-card"><img src="/assets/projects/tasks/zora/zora_persona_2.png"
                          alt="Meera – Cultural Planner"></div>
                    </div>
                  </div>
                  <button class="carousel-btn next"><i class="fa-solid fa-angle-right"></i></button>
                </div>


                <!-- <div class="mw-760">
                  <img class="cs-image" src="/assets/projects/tasks/zora/zora_persona_1.png" alt="zora_persona_1"
                    loading="lazy" sizes="(max-width: 479px) 93vw, (max-width: 767px) 88vw, 650px" />
                </div>

                <div class="mw-760">
                  <img class="cs-image" src="/assets/projects/tasks/zora/zora_persona_2.png" alt="zora_persona_2"
                    loading="lazy" sizes="(max-width: 479px) 93vw, (max-width: 767px) 88vw, 650px" />
                </div> -->


              </div>
              <br>
              <br>



              <!-- Key Insights -->
              <div class="key-insights-section">
                <div class="caption">KEY INSIGHTS</div>
                <p>Top findings from research and the corresponding design opportunities for ZORA:</p>

                <div class="insights-grid" style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px;">

                  <div class="insight-column" style="background-color: #B1E0FF; padding: 15px; border-radius: 8px;">
                    <h4 style="font-weight: 700; color: #1a1a1a; text-align: center;">Insight</h4>
                    <ul style="font-family: 'Ovo';">
                      <li> 70% book trips through websites/apps</li>
                      <li>80% rely on social media & friends</li>
                      <li>65% find it hard to estimate trip budgets</li>
                      <li>60% want customizable itineraries</li>
                    </ul>
                  </div>

                  <div class="problem-column" style="background-color: #E2D4FB; padding: 15px; border-radius: 8px;">
                    <h4 style="font-weight: 700; color: #1a1a1a; text-align: center;">Problem Identified</h4>
                    <ul style="font-family: 'Ovo';">
                      <li>Users jump between multiple platforms</li>
                      <li>Authenticity is valued over marketing</li>
                      <li>Budget tracking is unclear</li>
                      <li>Static plans don’t suit real users</li>
                    </ul>
                  </div>

                  <div class="opportunity-column" style="background-color: #B3ECE9; padding: 15px; border-radius: 8px;">
                    <h4 style="font-weight: 700; color: #1a1a1a; text-align: center;">Design Opportunity</h4>
                    <ul style="font-family: 'Ovo';">
                      <li>Integrate discovery + booking in one smooth flow</li>
                      <li>Social + community-driven recommendations</li>
                      <li>Smart budget planner with transparency</li>
                      <li>Editable AI-generated itineraries</li>
                    </ul>
                  </div>

                </div>
              </div>

              <br>
              <br>



              <!-- Pain Points Section -->
              <section class="cs-pain-points">
                <div class="caption">PAIN POINTS</div>
                <p>Key challenges discovered across all ZORA users:</p>

                <div class="solutions-grid"
                  style="display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; margin-top: 20px;">

                  <div class="solution-item">
                    <h4 style="color:#EA4335; font-weight:700;">Decision Fatigue</h4>
                    <p>AI-curated itineraries with smart filters reduce choices, making trip planning simple and
                      stress-free.</p>
                  </div>

                  <div class="solution-item">
                    <h4 style="color:#1c4e9e; font-weight:700;">Lack of Trust</h4>
                    <p>Verified user content, transparent pricing, and community-driven recommendations increase
                      reliability.</p>
                  </div>

                  <div class="solution-item">
                    <h4 style="color:#114435; font-weight:700;">Limited Personalization</h4>
                    <p>AI-generated itineraries are tailored to user interests, budgets, and trip duration, with
                      editable options.</p>
                  </div>

                  <div class="solution-item">
                    <h4 style="color:#f2b705; font-weight:700;">Budget Confusion</h4>
                    <p>Smart budget planner offers clear breakdowns and cost-effective suggestions for seamless trip
                      management.</p>
                  </div>

                  <div class="solution-item">
                    <h4 style="color:#6f42c1; font-weight:700;">Fragmented Discovery</h4>
                    <p>Integrated discovery feed combining social posts, traveler stories, and trending trips improves
                      inspiration and planning.</p>
                  </div>

                </div>

              </section>

              <br>


              <!-- Solutions Section -->
              <section class="cs-solutions">
                <div class="caption">SOLUTIONS</div>
                <p>How ZORA simplifies the travel planning experience:</p>

                <ul>
                  <li><strong>Decision Fatigue:</strong> AI-curated itineraries and smart filters simplify choices for
                    faster planning.</li>
                  <li><strong>Lack of Trust:</strong> Verified content and transparent pricing help users make confident
                    decisions.</li>
                  <li><strong>Limited Personalization:</strong> AI tailors trips to user preferences, budgets, and
                    travel styles.</li>
                  <li><strong>Budget Confusion:</strong> A built-in budget planner gives clear cost breakdowns and
                    affordable options.</li>
                  <li><strong>Fragmented Discovery:</strong> An integrated feed combines user stories, trending trips,
                    and community tips for inspiration.</li>
                </ul>
              </section>
              <br><br>


              <!-- User Journey Section -->
              <section>
                <div class="caption">USER JOURNEY MAP</div>
                <p>A clear journey showing
                  how <strong>ZORA</strong> guides users from discovery to booking and sharing experiences.</p>

                <!-- <div>
                 <div id="journey-grid"
                  style="display: flex; gap: 15px; width: 100%; font-size: 0.95em; position: relative;">
                
                  <div
                    style="flex:0 0 160px; background-color:#f7f7f7; color:#444; font-weight:bold; text-align:right; border-radius:12px 0 0 12px; border-right:1px solid #e5e5e5; box-shadow:0 4px 15px rgba(0,0,0,0.05);">
                    <div
                      style="padding:18px; height:36px; background:#e9ecef; border-bottom:1px solid #e5e5e5; border-radius:12px 0 0 0;">
                    </div>
                    <div style="padding:18px; border-bottom:1px solid #e5e5e5;">Actions</div>
                    <div style="padding:18px; border-bottom:1px solid #e5e5e5;">Painpoints</div>
                    <div style="padding:18px; border-bottom:1px solid #e5e5e5;">Emotions</div>
                    <div style="padding:18px; border-radius:0 0 0 12px;">Opportunities</div>
                  </div>

                  <div style="display:flex; flex:1; gap:15px;">


                    <div
                      style="flex:1; background:#d6efff; border-radius:12px; box-shadow:0 4px 15px rgba(0,0,0,0.05); overflow:hidden;">
                      <div
                        style="padding:18px; background:#90c8ff; color:#1c4e9e; font-weight:bold; text-align:center; border-bottom:1px solid #90c8ff;">
                        DISCOVER</div>
                      <div style="padding:18px; border-bottom:1px solid #b3d9ff;">Browses for destinations</div>
                      <div style="padding:18px; border-bottom:1px solid #b3d9ff;">Scattered inspiration sources</div>
                      <div style="padding:18px; border-bottom:1px solid #b3d9ff; color:transparent;">&nbsp;</div>
                      <div style="padding:18px; font-weight:bold; color:#1c4e9e;">Curated social feed</div>
                    </div>


                    <div
                      style="flex:1; background:#d6fff0; border-radius:12px; box-shadow:0 4px 15px rgba(0,0,0,0.05); overflow:hidden;">
                      <div
                        style="padding:18px; background:#89e0b1; color:#114435; font-weight:bold; text-align:center; border-bottom:1px solid #89e0b1;">
                        PLAN</div>
                      <div style="padding:18px; border-bottom:1px solid #99e0c7;">Tries building itinerary</div>
                      <div style="padding:18px; border-bottom:1px solid #99e0c7;">Too many tabs</div>
                      <div style="padding:18px; border-bottom:1px solid #99e0c7; color:transparent;">&nbsp;</div>
                      <div style="padding:18px; font-weight:bold; color:#114435;">AI builds + edits itinerary</div>
                    </div>


                    <div
                      style="flex:1; background:#f0e6ff; border-radius:12px; box-shadow:0 4px 15px rgba(0,0,0,0.05); overflow:hidden;">
                      <div
                        style="padding:18px; background:#c7a8ff; color:#6f42c1; font-weight:bold; text-align:center; border-bottom:1px solid #c7a8ff;">
                        BOOK</div>
                      <div style="padding:18px; border-bottom:1px solid #d4c8f0;">Compares pricing</div>
                      <div style="padding:18px; border-bottom:1px solid #d4c8f0;">Hidden charges</div>
                      <div style="padding:18px; border-bottom:1px solid #d4c8f0; color:transparent;">&nbsp;</div>
                      <div style="padding:18px; font-weight:bold; color:#6f42c1;">Transparent breakdown</div>
                    </div>

      
                    <div
                      style="flex:1; background:#fffbe6; border-radius:12px; box-shadow:0 4px 15px rgba(0,0,0,0.05); overflow:hidden;">
                      <div
                        style="padding:18px; background:#ffe699; color:#f2b705; font-weight:bold; text-align:center; border-bottom:1px solid #ffe699;">
                        SHARE</div>
                      <div style="padding:18px; border-bottom:1px solid #ffe699;">Posts experience</div>
                      <div style="padding:18px; border-bottom:1px solid #ffe699;">No central platform</div>
                      <div style="padding:18px; border-bottom:1px solid #ffe699; color:transparent;">&nbsp;</div>
                      <div style="padding:18px; font-weight:bold; color:#f2b705;">Built-in review + community</div>
                    </div>

                  </div>
                </div>
             
                <div
                  style="position:absolute; left:190px; right:30px; height:50px; top:310px; pointer-events:none; z-index:10;">
                  <svg style="width:100%; height:100%;" viewBox="0 0 100 50" preserveAspectRatio="none">
                    <path d="M0,30 C25,5 50,45 75,5 100,30" stroke="#1c4e9e" stroke-width="2" fill="none" />
                  </svg>

                  <div
                    style="position:absolute; left:12.5%; top:-10%; transform:translate(-50%,0); font-size:2.2em; filter:drop-shadow(0 0 5px rgba(0,0,0,0.1));">
                    😕</div>
                  <div
                    style="position:absolute; left:37.5%; top:40%; transform:translate(-50%,0); font-size:2.2em; filter:drop-shadow(0 0 5px rgba(0,0,0,0.1));">
                    😩</div>
                  <div
                    style="position:absolute; left:62.5%; top:-10%; transform:translate(-50%,0); font-size:2.2em; filter:drop-shadow(0 0 5px rgba(0,0,0,0.1));">
                    😐</div>
                  <div
                    style="position:absolute; left:87.5%; top:40%; transform:translate(-50%,0); font-size:2.2em; filter:drop-shadow(0 0 5px rgba(0,0,0,0.1));">
                    😊</div>
                </div>
               </div> -->

                <div class="mw-760">
                  <img class="cs-image" src="/assets/projects/tasks/zora/User Journey.png" alt="project_timeline"
                    loading="lazy" sizes="(max-width: 479px) 50vw, (max-width: 767px) 68vw, 650px" />
                </div>


              </section>

          </section>



          <!-- Information Architecture & Wireframes -->
          <section id="approach" class="cs-ia">
            <h2>Information Architecture & Wireframes</h2>

            <div class="cs-ia-structure">
              <h3>App Structure</h3>
              <ul>
                <li>Home / Discovery
                  <ul>
                    <li>Destination Highlights</li>
                    <li>Trending Trips / Stories</li>
                    <li>Search & Filters</li>
                    <li>AI Trip Planner
                      <ul>
                        <li>Select Destination</li>
                        <li>Set Duration & Budget</li>
                        <li>Pick Interests</li>
                        <li>Preview Itinerary</li>
                        <li>Edit / Swap Activities</li>
                        <li>Save / Book</li>
                      </ul>
                    </li>
                  </ul>
                </li>
                <li>Trip Detail
                  <ul>
                    <li>Overview & Photos</li>
                    <li>Reviews & Ratings</li>
                    <li>Add to Planner / Save</li>
                  </ul>
                </li>
                <li>Itinerary Preview
                  <ul>
                    <li>Day-by-Day Plan</li>
                    <li>Edit / Swap Activities</li>
                    <li>Budget & Duration Updates</li>
                  </ul>
                </li>
                <li>Booking / Payment
                  <ul>
                    <li>Trip Summary</li>
                    <li>Cost Breakdown</li>
                    <li>Payment Options</li>
                    <li>Confirmation</li>
                  </ul>
                </li>
                <li>Profile
                  <ul>
                    <li>Saved Trips</li>
                    <li>My Reviews</li>
                    <li>Travel Community</li>
                  </ul>
                </li>
                <li>Notifications
                  <ul>
                    <li>Upcoming Trips</li>
                    <li>Recommendations</li>
                    <li>Social Engagement</li>
                  </ul>
                </li>
              </ul>
            </div>

            <div class="cs-user-flow">
              <h3>Core User Flow: “Plan a Trip”</h3>
              <ol>
                <li>Home Feed → Discover Destinations</li>
                <li>Trip Detail → Overview & Reviews</li>
                <li>AI Planner → Input Info → Generate Itinerary</li>
                <li>Itinerary Preview → Customize / Swap</li>
                <li>Booking → Confirm & Save Trip</li>
              </ol>
            </div>

          </section>

          <div class="divider"></div>

          <section id="wireframe">

            <div class="cs-wireframes">
              <h2>Wireframes</h2>

              <p>The Wireframes establish the core structure and user flow, focusing on the functionality and
                information architecture from discovery to booking. They are the structural blueprint of the ZORA app.
              </p>
              <div class="wireframe-images">
                <img src="/assets/projects/tasks/zora/Wireframes_1.png" alt="Home / Discovery Screen" class="cs-image">
              </div>
            </div>

          </section>


          <!-- Visual Design -->
          <section id="design" class="cs-visuals">
            <h2>Visual Design</h2>

            <p>The Visual Designs apply the ZORA brand aesthetic to the established wireframes. These high-fidelity
              screens use modern visuals to deliver a seamless, personalized experience that directly solves the
              identified user pain points.</p>

            <div class="cs-visuals-images">
              <img src="/assets/projects/tasks/zora/visuals.png" alt="Zora AI Travel APP UI" class="cs-image">
            </div>
            <div class="cs-visuals-images">
              <img src="/assets/projects/tasks/zora/visuals_1.png" alt="Zora AI Travel APP UI" class="cs-image">
            </div>
            <div class="cs-visuals-images">
              <img src="/assets/projects/tasks/zora/visuals_2.png" alt="Zora AI Travel APP UI" class="cs-image">
            </div>
            <div class="cs-visuals-images">
              <img src="/assets/projects/tasks/zora/visuals_3.png" alt="Zora AI Travel APP UI" class="cs-image">
            </div>
            <div class="cs-visuals-images">
              <img src="/assets/projects/tasks/zora/visuals_4.png" alt="Zora AI Travel APP UI" class="cs-image">
            </div>
          </section>



          <!-- Interaction & Prototype (Optional) -->
          <section id="prototype" class="cs-prototype" style="margin-top:60px;">
            <h2>Prototype</h2>
            <!-- <div class="caption">🎯 INTERACTION & PROTOTYPE</div> -->
            <p style="max-width:800px; color:#555; line-height:1.6;">
              An interactive prototype was created in <strong>Figma</strong> to simulate key user flows such as
              itinerary customization, trip navigation, and seamless booking experience allowing users to explore the
              design directly within the page.
            </p>


            <div class="horizontal-flex">
              <a href="https://www.figma.com/proto/m289BxK2Vdn1WanElwl6SH/Zora-Travel-App?node-id=1-2&t=pRiprTgyVCEF7Cf0-1"
                target="_blank" class="">
                View Prototype

              </a>



            </div>

            <!-- Embedded Figma Prototype -->
            <div style="margin-top:30px; display:flex; justify-content:center;">
              <iframe style="border:1px solid #e5e5e5; border-radius:12px; width:100%; max-width:950px; height:600px;"
                src="https://www.figma.com/embed?embed_host=share&url=https://www.figma.com/proto/m289BxK2Vdn1WanElwl6SH/Zora-Travel-App?node-id=1-2&t=pRiprTgyVCEF7Cf0-1"
                allowfullscreen>
              </iframe>
            </div>

            <p style="text-align:center; margin-top:10px; color:#777; font-size:0.95em;">
              💡 For the best viewing experience, open the prototype in full screen.
            </p>
          </section>

          <!-- Conclusion -->
          <section id="conclusion" class="cs-conclusion">
            <h2>Conclusion</h2>
            <ul>
              <li>Integrating discovery, planning, and booking in one platform reduces user friction.</li>
              <li>AI-generated itineraries with edit options provide personalization while reducing decision
                fatigue.
              </li>
              <li>Community-driven social elements build trust and increase engagement.</li>
              <li>Iterative research and testing are crucial to ensure usability and relevance.</li>
            </ul>
          </section>

      </div>
    </div>


  </main>



  <br>
  <br>
  <br>





  <!-- ---------- 12. Footer ---------- -->`

export const PROJECT_10_SCRIPTS: { src?: string; inner?: string }[] = [
  {
    "src": "/js/casestudy.js"
  },
  {
    "inner": "\n    const scrollToTopBtn = document.getElementById('scrollToTop');\n    // Show button after scrolling down 300px\n    window.addEventListener('scroll', () => {\n      if (window.pageYOffset > 300) {\n        scrollToTopBtn.classList.add('show');\n      } else {\n        scrollToTopBtn.classList.remove('show');\n      }\n    });\n    // Smooth scroll to top on click\n    scrollToTopBtn.addEventListener('click', (e) => {\n      e.preventDefault();\n      window.scrollTo({\n        top: 0,\n        behavior: 'smooth'\n      });\n    });\n  "
  },
  {
    "inner": "\n    // Times in seconds\n    const startTime = 6411; // 1:46:51\n    const endTime = 6442; // 1:47:22\n    const loopDuration = (endTime - startTime) * 1000; // ms\n    setInterval(() => {\n      const iframe = document.getElementById('ytclip');\n      iframe.src = `https://www.youtube.com/embed/MJwbnAXLf1Q?autoplay=1&mute=1&start=${startTime}&controls=0&modestbranding=1&rel=0`;\n    }, loopDuration);\n  "
  },
  {
    "inner": "\n    const carousel = document.querySelector('.carousel-container');\n    const totalSlides = document.querySelectorAll('.persona-card').length;\n    let index = 0;\n    document.querySelector('.next').addEventListener('click', () => {\n      index = (index + 1) % totalSlides;\n      carousel.style.transform = `translateX(-${index * 100}%)`;\n    });\n    document.querySelector('.prev').addEventListener('click', () => {\n      index = (index - 1 + totalSlides) % totalSlides;\n      carousel.style.transform = `translateX(-${index * 100}%)`;\n    });\n  "
  },
  {
    "inner": "\n    (() => {\n      const wrapper = document.querySelector('.ia-slider .slider-wrapper');\n      const input = wrapper.querySelector('.slider-input');\n      const after = wrapper.querySelector('.ia-image.after');\n      const line = wrapper.querySelector('.compare-line');\n      const knob = wrapper.querySelector('.compare-knob');\n      function setPosition(percent) {\n        percent = Math.max(0, Math.min(100, percent));\n        after.style.clipPath = `inset(0 ${100 - percent}% 0 0)`;\n        line.style.left = `${percent}%`;\n        knob.style.left = `${percent}%`;\n      }\n      setPosition(+input.value || 50);\n      input.addEventListener('input', e => setPosition(+e.target.value));\n      let dragging = false;\n      wrapper.addEventListener('pointerdown', e => {\n        dragging = true;\n        wrapper.setPointerCapture(e.pointerId);\n        const rect = wrapper.getBoundingClientRect();\n        const p = ((e.clientX - rect.left) / rect.width) * 100;\n        setPosition(p);\n        input.value = p;\n      });\n      wrapper.addEventListener('pointermove', e => {\n        if (!dragging) return;\n        const rect = wrapper.getBoundingClientRect();\n        const p = ((e.clientX - rect.left) / rect.width) * 100;\n        setPosition(p);\n        input.value = p;\n      });\n      wrapper.addEventListener('pointerup', () => dragging = false);\n    })();\n  "
  }
]
