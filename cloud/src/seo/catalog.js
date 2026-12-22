import { CLOUD_SITE } from '../../platform/platform-routes.js';

// One shared source for page metadata, static HTML and guide content.
export const SITE=CLOUD_SITE;
export const SOCIAL_IMAGE=SITE+'/assets/mail/cloud-logo.png';
export const guides=[
  {
    "slug": "vps-hosting-india",
    "title": "VPS hosting in India",
    "description": "Compare Linux container VPS compute plans in INR, choose RAM and vCPU, and check the final Razorpay price before purchase.",
    "sections": [
      [
        "Choose a compute plan",
        "Start with the memory and CPU your application actually needs. Check the pricing calculator and select an available region. The billing country is separate from the server region."
      ],
      [
        "Pay and connect",
        "Indian checkout may use Razorpay. After verified payment and provisioning, copy your assigned SSH host and port from the dashboard. Keep your credentials private."
      ],
      [
        "Plan for storage",
        "Compute plans use shared ephemeral container storage, not a dedicated SSD allocation. Keep independent backups and check the plan terms before storing important files."
      ]
    ]
  },
  {
    "slug": "linux-vps-hosting",
    "title": "Linux VPS hosting",
    "description": "Explore configurable Linux container hosting with Ubuntu or Debian, SSH access and a single dashboard for billing and networking.",
    "sections": [
      [
        "Pick an operating system",
        "Choose an offered Ubuntu or Debian image and an available deployment region. Check resource availability before paying."
      ],
      [
        "Connect securely",
        "Use the SSH hostname and port shown in your dashboard. Verify the host fingerprint, use a strong password, and install only trusted packages."
      ],
      [
        "Understand container limits",
        "These Linux environments share a host kernel. Dedicated hardware, unrestricted kernel features and persistent disk space are not guaranteed."
      ]
    ]
  },
  {
    "slug": "telegram-bot-hosting",
    "title": "Telegram bot hosting",
    "description": "Learn how to host a Telegram bot on a Linux VPS, manage secrets, configure polling or webhooks, and keep backups.",
    "sections": [
      [
        "Prepare your bot",
        "Create a bot with BotFather and store its token in an environment variable, not in a public repository. Select resources based on concurrent users and background tasks."
      ],
      [
        "Run your bot",
        "Connect over SSH, install the appropriate Python or Node runtime, and install your application's dependencies. Use a process supervisor compatible with the container and test a command before inviting users."
      ],
      [
        "Polling or webhooks",
        "Polling needs outbound connectivity. A webhook needs a public HTTPS endpoint and a configured inbound HTTP route. Check the domain guide before using webhooks. Keep bot data in external persistent storage."
      ]
    ]
  },
  {
    "slug": "python-bot-hosting",
    "title": "Python bot hosting",
    "description": "Set up a Python application or bot on Linux container hosting, isolate dependencies and keep secrets out of source control.",
    "sections": [
      [
        "Prepare Python",
        "Check the Python version required by your project. Use a virtual environment and a pinned requirements file. Avoid running untrusted installation scripts."
      ],
      [
        "Deploy and monitor",
        "Upload your project via a secure connection, configure secrets locally, and start the process. Check application logs and resource use. Increase RAM or CPU only when measurements show a need."
      ],
      [
        "Protect application data",
        "Use an external database or backup destination for persistent records. Container redeployment may remove files stored on the root filesystem."
      ]
    ]
  },
  {
    "slug": "nodejs-hosting",
    "title": "Node.js hosting",
    "description": "Host a Node.js service on Linux containers, configure an HTTP listener, manage dependencies and connect a custom domain.",
    "sections": [
      [
        "Choose your runtime",
        "Install a supported Node.js release compatible with your project. Use a lockfile and npm ci for repeatable installs."
      ],
      [
        "Expose the HTTP service",
        "Listen on the intended application port and bind to the appropriate network interface. Add a supported inbound HTTP route from the dashboard and follow domain verification instructions."
      ],
      [
        "Keep your application reliable",
        "Set secrets outside the repository, handle shutdown gracefully and back up persistent data outside the container."
      ]
    ]
  },
  {
    "slug": "ubuntu-vps-hosting",
    "title": "Ubuntu VPS hosting",
    "description": "Explore offered Ubuntu Linux container images, secure SSH access, package installation and compute sizing.",
    "sections": [
      [
        "Select an Ubuntu image",
        "Pick an available Ubuntu version from the server configuration screen. Confirm package and runtime compatibility with your application."
      ],
      [
        "Set up your environment",
        "Use the assigned SSH connection details and update package indexes. Install only the packages required by your project. A container may not support every host-kernel or system service feature."
      ],
      [
        "Maintain backups",
        "Save configuration and important application data outside the ephemeral root filesystem before redeploying or changing capacity."
      ]
    ]
  },
  {
    "slug": "docker-hosting",
    "title": "Docker application hosting guide",
    "description": "Understand container hosting and Docker workload requirements before choosing a BabiesIQ Cloud compute plan.",
    "sections": [
      [
        "Check compatibility first",
        "BabiesIQ Cloud supplies Linux container environments, not unrestricted virtual machines. Nested Docker, privileged mode and kernel-dependent features are not guaranteed."
      ],
      [
        "Choose a supported deployment",
        "If your application can run directly with its runtime and dependencies, install them within the provided Linux environment. If it needs a Docker daemon or privileged operations, verify support before purchasing."
      ],
      [
        "Preserve data",
        "Keep external backups and use persistent storage outside the root filesystem where needed. Verify network and process requirements before migration."
      ]
    ]
  },
  {
    "slug": "website-hosting",
    "title": "Website hosting on Linux",
    "description": "Learn how to run a website, configure an inbound HTTP route and connect a domain using BabiesIQ Cloud.",
    "sections": [
      [
        "Start your web application",
        "Choose a compute plan that fits your workload. Install the application runtime or web server and test it locally on its intended port."
      ],
      [
        "Connect a domain",
        "Add an eligible inbound HTTP port or domain in your dashboard. Copy the exact DNS records provided and verify HTTPS before sending visitors to the site."
      ],
      [
        "Maintain your website",
        "Protect credentials, apply security updates and keep off-container backups of source files and databases. Confirm pricing and available infrastructure before launch."
      ]
    ]
  },
  {
    "slug": "developer-cloud-hosting",
    "title": "Developer cloud hosting and VPS API",
    "description": "Explore the BabiesIQ Cloud developer API for price discovery, hosted checkout and verified VPS order confirmation.",
    "sections": [
      [
        "Read the API guide",
        "The public developer documentation explains the price catalog and authenticated order creation. Create your developer key through your own account, never in client-side code."
      ],
      [
        "Use hosted checkout",
        "Use the documented order endpoint and idempotency key. Do not treat a client redirect as proof of payment; confirm the verified order through the API."
      ],
      [
        "Deliver securely",
        "Wait for verified provisioning and SSH readiness before delivering access. Do not expose API keys, payment details or root passwords in logs."
      ]
    ]
  }
];
const base=[
  {
    "path": "/",
    "title": "Linux VPS Hosting | BabiesIQ Cloud",
    "description": "Choose Linux VPS resources, compare compute pricing and manage servers, domains and billing with BabiesIQ Cloud.",
    "heading": "Your cloud. Made simple.",
    "intro": "Create a server your way. Pick a region, choose your resources, and manage it all in one simple dashboard."
  },
  {
    "path": "/pricing",
    "title": "Linux VPS Pricing & Plans | BabiesIQ Cloud",
    "description": "Compare configurable RAM and vCPU pricing, billing terms and country-specific checkout options.",
    "heading": "Choose RAM and CPU. See your price.",
    "intro": "64 standard priced combinations, plus configurable Pro capacity up to 24 GB RAM and 24 vCPU per container. Pro combinations require verified capacity and a confirmed price. No dedicated SSD quota is sold."
  },
  {
    "path": "/docs",
    "title": "Developer API Documentation | BabiesIQ Cloud",
    "description": "Integrate VPS price discovery, hosted payments and secure confirmation using the BabiesIQ Cloud developer API.",
    "heading": "Developer API documentation",
    "intro": "Complete integration guide for Telegram bots, Discord bots and websites. Get Linux VPS prices, create a Razorpay or PayPal hosted payment link, and securely confirm payment before delivering VPS login details."
  },
  {
    "path": "/rewards",
    "title": "Free VPS Referral Program Preview | BabiesIQ Cloud",
    "description": "Explore referral reward milestones, campaign availability and 10% first-purchase discount eligibility.",
    "heading": "Invite friends. Earn free VPS rewards.",
    "intro": "Check the rewards dashboard for current campaign availability and first-purchase discount eligibility."
  },
  {
    "path": "/affiliate",
    "title": "Affiliate and Ambassador Programs | BabiesIQ Cloud",
    "description": "Learn about affiliate and community ambassador applications. Commissions and payouts are not active.",
    "heading": "Affiliate and ambassador programs",
    "intro": "Grow your community with BabiesIQ Cloud. Apply to become an affiliate or community ambassador."
  },
  {
    "path": "/leaderboard",
    "title": "Monthly Referral Leaderboard | BabiesIQ Cloud",
    "description": "Learn about the optional anonymous ranking of referral payment candidates. Prizes are not active.",
    "heading": "Monthly referral leaderboard",
    "intro": "See monthly referral candidates and choose whether to join the anonymous ranking."
  },
  {
    "path": "/docs/invite-user",
    "title": "Invitation Guide | BabiesIQ Cloud",
    "description": "Learn how referral links, verified signups and eligible payments are tracked in the referral program preview.",
    "heading": "Invitation guide",
    "intro": "Check the rewards dashboard for current campaign availability and first-purchase discount eligibility."
  },
  {
    "path": "/docs/rewards-api",
    "title": "Rewards API Documentation | BabiesIQ Cloud",
    "description": "Read current account-session referral and growth endpoints, eligibility rules and integration limitations.",
    "heading": "Rewards API documentation",
    "intro": "Check the rewards dashboard for current campaign availability and first-purchase discount eligibility."
  },
  {
    "path": "/cookie-policy",
    "title": "Cookie Policy | BabiesIQ Cloud",
    "description": "Understand essential browser storage, optional tracking preferences and how to change your cookie choices.",
    "heading": "Cookie policy",
    "intro": "No optional analytics or marketing scripts are currently installed. Your consent choices are saved on this browser."
  }
];
export const publicPages=[...base,...guides.map(g=>({path:'/hosting/'+g.slug,title:g.title+' | BabiesIQ Cloud',description:g.description,heading:g.title,intro:g.description,sections:g.sections}))];
export function cloudSitemap(){
 const urls=publicPages.map(({path})=>'  <url><loc>'+SITE+path+'</loc></url>');
 return '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+urls.join('\n')+'\n</urlset>\n';
}
export const pageByPath=new Map(publicPages.map(p=>[p.path,p]));
export const privatePaths=['/login','/signup','/forgot-password','/reset-password','/verify-email','/auth/complete','/security','/notifications','/settings','/configure','/dashboard','/dashboard/rewards','/dashboard/wallet','/dashboard/instances/new','/dashboard/checkout','/dashboard/networking/ports','/domains','/instances','/instances/new','/create-instance','/create-server','/dashboard/create-instance','/dashboard/create-server','/dashboard/new','/admin','/admin/login'];
export const aliases={'/docs/-invite-user':'/docs/invite-user','/docs/developer-api':'/docs'};
export const legalPages={'/terms':'Terms of service','/privacy':'Privacy policy','/currency':'Currency preferences'};
export function normalizedPath(path){return path==='/'?path:path.replace(/\/+$/,'')}
export function seoForPath(path){
 path=normalizedPath(path);
 const page=pageByPath.get(path)||pageByPath.get(aliases[path]);
 if(page)return {...page,canonical:SITE+page.path,robots:'index,follow'};
 return {path,title:(legalPages[path]||'Account and service pages')+' | BabiesIQ Cloud',description:'BabiesIQ Cloud account and service information.',canonical:null,robots:'noindex,follow'};
}
