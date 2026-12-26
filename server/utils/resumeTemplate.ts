/**
 * Generates a clean printable & downloadable HTML Resume for Meer Ahmad Khan
 * (Muhammad Ahmad Baqir) aligned with the attached authentic CV & Nexvora 2027 role.
 */
export function buildResumeHtml(): string {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Meer Ahmad Khan (Muhammad Ahmad Baqir) — Resume</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 40px 24px;
      font-family: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      background: #050507;
      color: #f5f5f4;
      line-height: 1.55;
    }
    .sheet {
      max-width: 840px;
      margin: 0 auto;
      background: #0d0d11;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 18px;
      padding: 40px;
    }
    .top {
      display: flex;
      flex-wrap: wrap;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px 24px;
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
      padding-bottom: 24px;
      margin-bottom: 24px;
    }
    h1 { margin: 0 0 6px; font-size: 28px; letter-spacing: -0.025em; color: #ffffff; }
    .role { color: #f5ed00; font-weight: 600; font-size: 14.5px; margin: 0 0 6px; }
    .meta { font-size: 13px; color: #a1a1aa; overflow-wrap: anywhere; }
    .meta-links { text-align: right; }
    .meta a { color: #f5ed00; text-decoration: none; }
    h2 {
      font-size: 11.5px;
      text-transform: uppercase;
      letter-spacing: 0.14em;
      color: #f5ed00;
      margin: 26px 0 10px;
    }
    .job { margin-bottom: 14px; }
    .job-head { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px; font-weight: 600; font-size: 14.5px; }
    .job-date { color: #a1a1aa; font-weight: 500; font-size: 12.5px; }
    ul { margin: 6px 0 0; padding-left: 18px; }
    li { margin-bottom: 5px; font-size: 13.5px; color: #d4d4d8; }
    .pill-wrap { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 8px; }
    .pill {
      font-size: 12px;
      padding: 4px 10px;
      background: rgba(255, 255, 255, 0.05);
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 999px;
      color: #e4e4e7;
    }
    .actions {
      max-width: 840px;
      margin: 0 auto 16px;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    .btn {
      border: none;
      background: #f5ed00;
      color: #0a0a0a;
      padding: 9px 18px;
      border-radius: 999px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      text-decoration: none;
    }
    @media (max-width: 640px) {
      body { padding: 20px 12px; }
      .sheet { padding: 22px 18px; }
      .meta-links { text-align: left; }
    }
    @media print {
      body { background: #fff; color: #0a0a0a; padding: 0; }
      .sheet { background: #fff; border: none; padding: 12px; }
      h1 { color: #0a0a0a; }
      .role, h2 { color: #854d0e; }
      li, .pill, .meta, .job-date { color: #18181b; }
      .actions { display: none; }
    }
  </style>
</head>
<body>
  <div class="actions">
    <button class="btn" onclick="window.print()">Print / Save as PDF</button>
  </div>
  <main class="sheet">
    <header class="top">
      <div>
        <h1>Meer Ahmad Khan <span style="font-weight:400;font-size:18px;color:#a1a1aa;">(Muhammad Ahmad Baqir)</span></h1>
        <p class="role">Co-Founder, Nexvora Solutions (2027) · Co-Founder / CEO, Nextcollab</p>
        <p class="meta">Lahore &amp; Karachi, Pakistan · <a href="tel:+923058222405">+923058222405</a> · <a href="mailto:meerahmadkhanameer@gmail.com">meerahmadkhanameer@gmail.com</a></p>
      </div>
      <div class="meta meta-links">
        <div>Portfolio: <a href="https://meerahmadkhan.online">meerahmadkhan.online</a></div>
        <div>LinkedIn: <a href="https://www.linkedin.com/in/meerahmadkhan/">linkedin.com/in/meerahmadkhan</a></div>
        <div>Credly: <a href="https://www.credly.com/users/meerahmadkhan">credly.com/users/meerahmadkhan</a></div>
      </div>
    </header>

    <section>
      <h2>Professional Summary</h2>
      <p style="font-size:13.5px;color:#d4d4d8;margin:0;">
        Results-driven technology leader and Co-Founder building and scaling business operations at Nexvora Solutions (2027) and Nextcollab. Expertise spans software development solutions, full-stack &amp; mobile engineering, senior B2B sales, client acquisition, and project management—transforming business objectives into measurable digital growth.
      </p>
    </section>

    <section>
      <h2>Experience</h2>
      <div class="job">
        <div class="job-head">
          <span>Co-Founder — Nexvora Solutions</span>
          <span class="job-date">2027 · Active</span>
        </div>
        <ul>
          <li>Lead company direction and partner directly with clients on planning, design, and growth from discovery to launch day.</li>
        </ul>
      </div>
      <div class="job">
        <div class="job-head">
          <span>Co-Founder / CEO — Nextcollab Software Company</span>
          <span class="job-date">2023 – Present</span>
        </div>
        <ul>
          <li>Co-founded and lead a software development and digital solutions company overseeing business development, client relationships, and delivery coordination.</li>
        </ul>
      </div>
      <div class="job">
        <div class="job-head">
          <span>Senior Sales Specialist — CogniClose</span>
          <span class="job-date">Oct 2026 – Dec 2026</span>
        </div>
        <ul>
          <li>Managed sales activities, client discovery, negotiations, and process improvements to expand B2B opportunities.</li>
        </ul>
      </div>
      <div class="job">
        <div class="job-head">
          <span>Founding Sales Executive — Higlax Solutions Software Company</span>
          <span class="job-date">Sep 2026 – Dec 2026</span>
        </div>
        <ul>
          <li>Developed new business pipelines via targeted outreach, prospect research, solution alignment, and client negotiations.</li>
        </ul>
      </div>
      <div class="job">
        <div class="job-head">
          <span>Sales Specialist Dispatch — Nexstar Solutions</span>
          <span class="job-date">Feb 2026 – Jul 2026</span>
        </div>
        <ul>
          <li>Managed truck dispatch operations, coordinated drivers, and built customer relationships driving transportation growth.</li>
        </ul>
      </div>
      <div class="job">
        <div class="job-head">
          <span>Professional Freelancer &amp; Web Developer — Upwork</span>
          <span class="job-date">2021 – 2024</span>
        </div>
        <ul>
          <li>Delivered tailored websites and client solutions across requirements scoping, timelines, updates, and long-term support.</li>
        </ul>
      </div>
    </section>

    <section>
      <h2>Education</h2>
      <ul>
        <li><strong>University of Central Punjab</strong> — BS Computer Science (2024 – 2028)</li>
        <li><strong>Virtual University of Pakistan</strong> — BS Software Engineering (2026 – 2028)</li>
      </ul>
    </section>

    <section>
      <h2>Core Capabilities</h2>
      <div class="pill-wrap">
        <span class="pill">Project Management &amp; Leadership</span>
        <span class="pill">B2B Sales &amp; Client Acquisition</span>
        <span class="pill">Full-Stack Web (React / Node / Django)</span>
        <span class="pill">Mobile Apps (iOS / Android / Flutter)</span>
        <span class="pill">Cloud &amp; DevOps (Docker / K8s)</span>
        <span class="pill">AI Automation &amp; API Integration</span>
        <span class="pill">UI/UX &amp; Design Thinking</span>
        <span class="pill">SaaS &amp; WordPress Development</span>
      </div>
    </section>

    <section>
      <h2>Languages</h2>
      <p style="font-size:13.5px;color:#d4d4d8;margin:0;">English (Professional Working Proficiency) · Urdu (Native / Fluent) · Spanish (Basic Proficiency)</p>
    </section>
  </main>
</body>
</html>`;
}
