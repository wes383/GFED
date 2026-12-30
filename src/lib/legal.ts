import type { Locale } from "./prefs";

export interface LegalTable {
  columns: string[];
  rows: string[][];
}

export interface LegalLink {
  href: string;
  label: string;
}

export interface LegalSection {
  title: string;
  paragraphs?: string[];
  items?: string[];
  table?: LegalTable;
  paragraphsAfter?: string[];
  link?: LegalLink;
}

export interface LegalDocument {
  title: string;
  updated: string;
  intro: string[];
  sections: LegalSection[];
}

export interface LegalTexts {
  privacy: LegalDocument;
  terms: LegalDocument;
}

const CONTACT_EMAIL = "support@wesluma.com";

const CONTACT_LINK: LegalLink = {
  href: `mailto:${CONTACT_EMAIL}`,
  label: CONTACT_EMAIL,
};

const zh: LegalTexts = {
  privacy: {
    title: "隐私政策",
    updated: "最后更新与生效日期：2026 年 12 月 30 日",
    intro: [
      "GFED（以下简称「本站」或「我们」）是一款电影资料与评价索引网站。我们重视你的个人信息与隐私保护，并依据适用的法律法规处理你的个人信息。",
      "本政策说明你在访问或使用本站时，我们如何收集、使用、存储、共享和保护相关信息，以及你依法享有的权利。请在使用本站前仔细阅读并充分理解本政策。",
      "本站不设用户账号系统，不提供评论、上传、交易或支付功能。本政策适用于本站提供的全部页面与功能；本站包含的第三方网站或服务适用其各自的隐私政策，不适用本政策。",
    ],
    sections: [
      {
        title: "一、我们收集的信息",
        paragraphs: [
          "我们遵循合法、正当、必要和诚信原则，仅收集实现本政策所述目的所必需的信息。",
        ],
        items: [
          "你主动提供的信息：当你通过电子邮箱 support@wesluma.com 与我们联系时，你提供的邮箱地址、邮件内容以及你自愿附带的其他联系方式，将由我们为处理你的咨询、反馈或相关请求而收集和使用。请勿在邮件中填写与反馈事项无关的敏感个人信息。",
          "自动收集的信息：为记住你的界面偏好，本站使用必要 Cookie（gfed-locale、gfed-theme；另有一个仅运营者使用的 gfed-mdblist-bypass）和浏览器本地存储（gfed:latest-only、gfed:watch-region）。Cookie 存储于你的设备，并会在你访问本站时随请求发送至本站服务器，仅用于渲染对应的语言与主题；本地存储仅保留在你所使用的浏览器中，不会随请求发送。",
          "聚合访问统计：本站使用 Vercel Analytics 记录页面访问量与来源，用于了解内容的整体使用情况。该服务不使用 Cookie，不进行跨设备或跨站追踪，仅以聚合形式统计，不用于识别个人。",
          "日志信息：本站的托管服务商可能按照行业惯例记录访问日志，包括 IP 地址、浏览器类型与版本、访问时间、请求地址及错误信息，用于保障服务安全、排查故障和防止滥用。",
          "安全防护信息：为防止高频请求、滥用和攻击，我们会短期处理请求来源的 IP 地址，并通过 Upstash Redis 记录每日评分查询配额计数（按 IP 记录，最长保留 2 天）；若启用页面访问限流，也会记录短期的请求频率计数。托管平台（Vercel）可能对异常流量进行限流或人机质询。该等信息仅用于安全防护与配额控制，到期后自动失效，不用于识别或画像。",
        ],
      },
      {
        title: "二、信息的使用目的与法律依据",
        paragraphs: [
          "我们处理个人信息的法律依据主要包括：为提供本站服务所必需、履行法定义务所必需，以及在你自愿提交反馈等场景下取得的同意。涉及敏感个人信息或法律要求单独同意的情形，我们将依法另行取得你的单独同意。",
          "我们仅在下列目的和必要的范围内使用上述信息：",
        ],
        items: [
          "提供并维护本站的基本功能，包括记住你的语言与主题偏好；",
          "接收、理解和回应你的意见反馈，排查页面或数据问题；",
          "了解内容的整体使用情况，用于改进本站的内容与体验；",
          "保障本站及服务的安全稳定运行，防范欺诈、滥用和攻击；",
          "遵守法律法规要求，配合有权机关依法开展的调查。",
        ],
        paragraphsAfter: [
          "我们不会将上述信息用于广告定向、用户画像或自动化决策。",
        ],
      },
      {
        title: "三、Cookie 与同类技术",
        paragraphs: [
          "本站仅使用为你提供界面偏好所必需的第一方 Cookie。本站使用 Vercel Analytics 统计页面访问量：该服务不使用 Cookie，不进行跨设备或跨站追踪，仅生成聚合访问数据；本站不接入第三方广告，也不使用非必要的第三方 Cookie。",
        ],
        table: {
          columns: ["名称", "用途", "类型", "有效期"],
          rows: [
            [
              "gfed-locale",
              "记住界面语言（中文或英文）",
              "第一方必要 Cookie",
              "1 年",
            ],
            ["gfed-theme", "记住明暗主题", "第一方必要 Cookie", "1 年"],
            [
              "gfed-mdblist-bypass",
              "运营者调试时跳过评分查询配额（仅运营者使用）",
              "第一方必要 Cookie",
              "5 年",
            ],
            [
              "gfed:latest-only",
              "记住「只看最新」开关状态",
              "浏览器本地存储",
              "直至你清除",
            ],
            [
              "gfed:watch-region",
              "记住观看渠道的地区偏好",
              "浏览器本地存储",
              "直至你清除",
            ],
          ],
        },
        paragraphsAfter: [
          "你可以通过浏览器设置删除或拒绝 Cookie，并清除本地存储。拒绝必要 Cookie 后，语言与主题偏好将无法保存，但不影响本站的基本浏览功能。",
          "如未来调整统计分析方式、引入广告或其他非必要 Cookie，我们将在启用前更新本政策，并依法取得你的同意。",
        ],
      },
      {
        title: "四、委托处理与第三方共享",
        paragraphs: [
          "我们不会出售或出租你的个人信息，也不会为商业推广目的向第三方提供你的个人信息。除下列情形外，我们不会与第三方共享你的信息：",
        ],
        items: [
          "电子邮件：你通过 support@wesluma.com 与我们联系时，邮件内容、发件人地址及邮件传输所需的信息由邮件服务商按其隐私政策处理，以便我们接收并回复你的邮件。",
          "TMDB：本站的影片海报与剧照由 image.tmdb.org 直接向你的浏览器提供。加载图片时，你的 IP 地址、User-Agent 等请求信息会发送至 TMDB。本站服务端亦调用 TMDB API 获取影片资料。",
          "wsrv.nl：当 TMDB 图片直连失败，或检测到你的访问来自图片访问受限的地区（如中国大陆）时，本站会使用 wsrv.nl 图片代理加载海报、剧照和人物头像；此外，详情页顶部导航的颜色采样始终通过该代理加载一张小尺寸剧照缩略图。此时你的 IP 地址、User-Agent、所请求的图片地址等请求信息会发送至 wsrv.nl，由其按自身隐私政策处理。除颜色采样缩略图外，该代理仅在直连失败或上述地区访问时启用。",
          "MDBList 与 Supabase：本站服务端分别调用其接口获取公开评分、榜单与奖项数据。该等请求不包含你的个人信息，我们不会向其传输访客信息。",
          "Upstash：本站使用 Upstash Redis 存储影片评分缓存和短期配额计数。评分缓存不包含你的个人信息；配额计数包含请求来源的 IP 地址（用于控制单个来源每日可触发的评分查询次数），最长保留 2 天。Upstash 作为基础设施服务商，按其自身隐私政策处理相关数据。",
          "Vercel Analytics：本站使用 Vercel Analytics 统计页面访问量与来源，用于了解内容的整体使用情况。该服务不使用 Cookie，也不跨站识别访客；访问数据由 Vercel 作为托管与基础设施服务商按其隐私政策处理，不用于广告定向。",
          "Vercel Firewall：本站可能通过托管平台 Vercel 的防火墙对异常流量实施限流或人机质询，相关请求信息（如 IP 地址、请求路径、浏览器标识与 TLS 指纹）由 Vercel 按其隐私政策处理，仅用于安全防护。",
          "法律要求：根据法律法规、司法或行政机关的强制性要求，或为保护本站、用户及公众的合法权益所必需时，我们可能依法提供必要信息。",
        ],
        paragraphsAfter: [
          "上述第三方可能在其隐私政策中规定不同的处理规则，建议你在使用相关服务前予以查阅。",
        ],
      },
      {
        title: "五、跨境传输",
        paragraphs: [
          "TMDB、wsrv.nl、Upstash、Vercel 及邮件服务商等第三方可能位于你所居住的司法辖区之外。当你发送邮件或访问本站时，为实现本政策所述目的所必需的信息可能被传输至其他国家或地区，并在当地存储或处理。",
          "我们将依据适用法律要求相关第三方采取适当的数据保护措施；如法律要求就跨境传输取得你的单独同意，我们将另行告知并取得同意。若你不同意相关传输，请勿通过邮件向我们提供个人信息，并可通过浏览器设置阻止第三方图片加载；此举可能影响部分页面的展示效果。",
        ],
      },
      {
        title: "六、存储与保护",
        items: [
          "存储期限：Cookie 的有效期为 1 年，本地存储保留至你主动清除；邮件及反馈内容保存至相关事项处理完毕或你要求删除时止；访问日志的保存期限由托管服务商的日志策略决定。",
          "安全措施：我们采取合理的技术与管理措施保护信息安全，防止未经授权的访问、泄露、篡改或丢失。",
          "风险提示：互联网环境并非绝对安全，我们无法保证信息在传输或存储过程中的绝对安全。如发生个人信息安全事件，我们将依法采取补救措施并履行告知义务。",
        ],
      },
      {
        title: "七、你的权利",
        paragraphs: [
          "在适用法律允许的范围内，你有权对你的个人信息行使以下权利：",
        ],
        items: [
          "查阅、复制我们持有的你的个人信息；",
          "要求更正、补充不准确或不完整的信息；",
          "要求删除个人信息；",
          "撤回你此前作出的同意，但撤回不影响撤回前基于同意已进行的处理活动的效力；",
          "要求我们解释个人信息处理规则；",
          "在符合法定条件时，请求将你的个人信息转移至你指定的第三方。",
        ],
        paragraphsAfter: [
          "你可以通过电子邮箱 support@wesluma.com 提出上述请求。为保障安全，我们可能需要先核实你的身份。我们将在法律规定的期限内处理并答复。",
          "若你认为我们的个人信息处理活动侵害了你的合法权益，你可以向有管辖权的监管机构投诉、举报，或依法寻求其他救济。",
        ],
      },
      {
        title: "八、未成年人保护",
        paragraphs: [
          "本站不面向未达到其所在司法辖区法定同意年龄的儿童，我们不会在知情的情况下收集儿童的个人信息。未满法定成年年龄的未成年人应在监护人指导下使用本站。",
          "若监护人发现未成年人在未经同意的情况下向我们提交了个人信息，请通过电子邮箱 support@wesluma.com 联系我们，我们将依法及时删除。",
        ],
      },
      {
        title: "九、本政策的更新",
        paragraphs: [
          "我们可能根据法律法规变化、业务调整或技术更新适时修订本政策。修订后的政策将在本站公布，并更新文首的日期。",
          "对于重大变更，我们将在站内以显著方式提示；如变更涉及基于同意进行的处理，我们将依法重新取得你的同意。",
        ],
      },
      {
        title: "十、联系我们",
        paragraphs: [
          "如你对本政策或个人信息处理有任何疑问、意见或请求，请通过以下电子邮箱与我们联系。我们将在收到请求后及时处理，并在法律规定的期限内答复。",
        ],
        link: CONTACT_LINK,
      },
    ],
  },
  terms: {
    title: "用户协议",
    updated: "最后更新与生效日期：2026 年 12 月 30 日",
    intro: [
      "欢迎使用 GFED。本协议是你与 GFED 运营者（以下简称「我们」）之间就访问和使用本站所订立的协议。",
      "请你在使用本站前仔细阅读并充分理解本协议全部内容，特别是免责声明、责任限制和争议解决条款。你访问或使用本站，即表示你已阅读、理解并同意受本协议约束；如你不同意本协议的任何内容，请停止使用本站。",
    ],
    sections: [
      {
        title: "一、协议的适用范围与变更",
        items: [
          "本协议适用于本站提供的全部页面、功能与内容。",
          "我们可能根据法律法规、业务或技术变化修订本协议，并在站内公布修订后的版本。修订内容自公布之日起生效；你继续使用本站，视为接受修订后的协议。",
          "未满法定成年年龄的未成年人应在监护人陪同下阅读本协议，并在取得监护人同意后使用本站。",
        ],
      },
      {
        title: "二、服务说明",
        items: [
          "本站提供电影资料、平台评分、榜单排名、奖项记录以及基于公开数据计算的 GFED 评分等信息聚合与展示服务。",
          "本站不是影片发行、播放、下载或票务平台，不提供影片内容本身，也不参与任何影片交易。",
          "本站目前免费提供服务。我们有权根据运营需要变更、中止或终止部分或全部服务，并将尽可能提前在站内提示；法律另有规定的除外。",
          "本站与 TMDB、IMDb、MDBList、各电影榜单及奖项机构之间不存在隶属、代理、合作或背书关系，另有明确说明的除外。",
        ],
      },
      {
        title: "三、数据与信息来源",
        items: [
          "本站的影片资料、平台评分、榜单与奖项数据来自第三方公开来源及本站的整理与维护，可能存在滞后、缺失、错误或版本差异。",
          "GFED 评分是依据本站公布的算法对公开数据进行的编辑性计算结果，仅代表本站的观点，不构成对影片质量、价值或市场表现的最终评价，也不构成任何投资、消费或其他专业建议。",
          "我们不对数据的准确性、完整性、及时性或适用性作出任何明示或默示的保证。你应自行核实重要信息，不应将本站数据作为唯一决策依据。",
          "榜单与奖项数据由 GFED 整理维护，可能存在疏漏或错误。",
          "奖项与榜单数据通常每周更新。",
        ],
      },
      {
        title: "四、知识产权",
        items: [
          "本站的页面设计、文字、图表、评分算法、数据编排及其他原创内容的知识产权归我们或相关权利人所有，受法律保护。",
          "影片名称、海报、剧照、商标、榜单名称、奖项名称及其他第三方内容的知识产权归各自权利人所有。本站仅在提供信息展示所必需的范围内使用该等内容，不表示我们与相关权利人存在关联或获得其背书。",
          "未经我们事先书面许可，你不得复制、转载、镜像、爬取、批量下载、建立衍生数据库，或将本站内容用于商业目的。仅为个人学习、研究或非商业浏览目的的合理使用除外。",
          "本网站使用 TMDB 及其 API，但未获 TMDB 认可、认证或以其他方式批准。TMDB 及其他第三方标识为其各自权利人的商标。",
        ],
      },
      {
        title: "五、使用规范",
        paragraphs: ["你承诺合法、合理地使用本站，不得实施下列行为："],
        items: [
          "利用本站从事任何违反法律法规、公序良俗或侵犯他人合法权益的活动；",
          "以自动化程序、爬虫或其他方式对本站实施高频访问、批量抓取或超出正常浏览需要的请求；",
          "绕过或试图绕过本站的访问限制、安全措施或接口鉴权；",
          "干扰、破坏本站或第三方服务的正常运行，包括但不限于植入恶意代码、发起拒绝服务攻击；",
          "删除、遮蔽或篡改本站的版权、商标及其他权利声明；",
          "未经授权将本站接口、数据或内容用于商业用途或向第三方转售。",
        ],
        paragraphsAfter: [
          "如你违反上述规定，我们有权视情节采取限制访问、屏蔽请求等措施，并保留依法追究法律责任的权利。",
        ],
      },
      {
        title: "六、第三方链接与服务",
        paragraphs: [
          "本站可能包含指向第三方网站或服务的链接，例如 IMDb、TMDB、Letterboxd。该等第三方服务由其运营者独立提供并独立承担责任。",
          "我们不对第三方网站或服务的内容、可用性、安全性或数据处理行为负责。你访问第三方服务时，应遵守其服务条款与隐私政策。",
        ],
      },
      {
        title: "七、免责声明与责任限制",
        items: [
          "本站按「现状」和「现有」基础提供。在法律允许的最大范围内，我们不就本站的准确性、可靠性、可用性、无中断或无错误作出任何明示或默示的保证。",
          "对于因使用或无法使用本站，或因依赖本站内容而产生的任何直接或间接损失，我们在法律允许的范围内不承担责任。",
          "在法律允许的范围内，我们就本协议或本站所承担的全部责任，以你因使用本站而实际遭受的直接损失为限；我们不承担间接、附带、特殊、惩罚性或利润损失。",
          "上述免责与责任限制不适用于依法不得排除或限制的责任，包括因我们的故意或重大过失造成的人身损害或财产损失。",
        ],
      },
      {
        title: "八、协议的终止",
        items: [
          "你可以随时停止使用本站。",
          "如你违反本协议或适用法律，我们有权暂停或终止你访问本站，无需事先通知。",
          "本协议终止后，知识产权、免责声明与责任限制、争议解决等条款继续有效。",
        ],
      },
      {
        title: "九、争议解决",
        items: [
          "本协议不排除或限制你所在司法辖区法律赋予你的、不可通过协议排除或限制的权利。",
          "因本协议或使用本站产生的争议，双方应首先友好协商解决；协商不成的，任何一方均可向有管辖权的法院提起诉讼。",
        ],
      },
      {
        title: "十、其他",
        items: [
          "本协议构成双方就本站使用事宜达成的完整合意，并取代此前就同一事项作出的任何口头或书面说明。",
          "如本协议的任何条款被认定为无效或不可执行，不影响其余条款的效力。",
          "本协议以英文版本为准；其他语言版本（包括中文译本）仅为方便阅读而提供。",
        ],
      },
      {
        title: "十一、联系我们",
        paragraphs: [
          "如你对本协议有任何疑问，请通过以下电子邮箱与我们联系。",
        ],
        link: CONTACT_LINK,
      },
    ],
  },
};

const en: LegalTexts = {
  privacy: {
    title: "Privacy Policy",
    updated: "Last updated and effective: 30 December 2026",
    intro: [
      "GFED (the “Site”, “we”, “us” or “our”) is a film data and ratings index. We respect your privacy and process personal information in accordance with applicable laws and regulations.",
      "This Privacy Policy explains how we collect, use, store, share and protect information when you access or use the Site, and the rights you have under applicable law. Please read it carefully before using the Site.",
      "The Site has no user account system and does not offer comments, uploads, transactions or payment features. This Policy applies to all pages and features of the Site. Third-party websites or services linked from the Site are governed by their own privacy policies and are not covered by this Policy.",
    ],
    sections: [
      {
        title: "1. Information We Collect",
        paragraphs: [
          "We follow the principles of lawfulness, legitimacy, necessity and good faith, and collect only the information necessary for the purposes described in this Policy.",
        ],
        items: [
          "Information you provide: When you contact us at support@wesluma.com, your email address, the content of your email and any other contact details you choose to provide are collected and used by us to handle your enquiry, feedback or related request. Please do not include sensitive personal information unrelated to your feedback.",
          "Information collected automatically: To remember your interface preferences, the Site uses strictly necessary cookies (gfed-locale and gfed-theme, plus gfed-mdblist-bypass, which is used only by the operator) and browser local storage (gfed:latest-only and gfed:watch-region). Cookies are stored on your device and sent to our servers with your requests when you visit the Site, solely to render the corresponding language and theme. Local storage remains in your browser and is not sent with requests.",
          "Aggregate analytics: The Site uses Vercel Analytics to record page views and referral sources in order to understand how content is used overall. The service uses no cookies, does not track visitors across devices or sites, and reports aggregate data only; it is not used to identify individuals.",
          "Log information: Our hosting provider may keep access logs in the ordinary course of business, including IP address, browser type and version, time of access, requested URL and error information, for security, troubleshooting and abuse prevention.",
          "Security information: To prevent high-frequency requests, abuse and attacks, we briefly process the IP address of the requesting client and keep daily ratings-lookup quota counters in Upstash Redis (keyed by IP, retained for up to 2 days); where page rate limiting is enabled, short-lived request-frequency counters are also kept. Our hosting platform (Vercel) may rate-limit or challenge abnormal traffic. This information is used solely for security and quota control, expires automatically, and is not used to identify or profile you.",
        ],
      },
      {
        title: "2. Purposes and Legal Bases",
        paragraphs: [
          "We process personal information primarily on the basis of necessity to provide the Site, necessity to comply with legal obligations, and your consent where you voluntarily submit feedback. Where sensitive personal information is involved or applicable law requires separate consent, we will obtain such consent separately.",
          "We use the information only for the following purposes and to the extent necessary:",
        ],
        items: [
          "providing and maintaining basic Site features, including remembering your language and theme preferences;",
          "receiving, understanding and responding to your feedback and investigating page or data issues;",
          "understanding how content is used overall so we can improve the Site;",
          "ensuring the security and stability of the Site and preventing fraud, abuse and attacks;",
          "complying with applicable laws and cooperating with competent authorities in lawful investigations.",
        ],
        paragraphsAfter: [
          "We do not use this information for targeted advertising, user profiling or automated decision-making.",
        ],
      },
      {
        title: "3. Cookies and Similar Technologies",
        paragraphs: [
          "The Site uses only first-party cookies that are strictly necessary to provide interface preferences. The Site uses Vercel Analytics to measure page views: the service sets no cookies, does not track visitors across devices or sites, and produces aggregate data only. The Site does not use third-party advertising or non-essential third-party cookies.",
        ],
        table: {
          columns: ["Name", "Purpose", "Type", "Retention"],
          rows: [
            [
              "gfed-locale",
              "Remembers your interface language (Chinese or English)",
              "First-party strictly necessary cookie",
              "1 year",
            ],
            [
              "gfed-theme",
              "Remembers your light or dark theme",
              "First-party strictly necessary cookie",
              "1 year",
            ],
            [
              "gfed-mdblist-bypass",
              "Skips the ratings-lookup quota for the operator's debugging (operator only)",
              "First-party strictly necessary cookie",
              "5 years",
            ],
            [
              "gfed:latest-only",
              "Remembers the “Latest only” toggle",
              "Browser local storage",
              "Until you clear it",
            ],
            [
              "gfed:watch-region",
              "Remembers your preferred watch-provider region",
              "Browser local storage",
              "Until you clear it",
            ],
          ],
        },
        paragraphsAfter: [
          "You may delete or reject cookies and clear local storage through your browser settings. If you reject the necessary cookies, your language and theme preferences will not be saved, but basic browsing will not be affected.",
          "If we change how analytics works, or introduce advertising or other non-essential cookies in the future, we will update this Policy before enabling them and obtain your consent as required by law.",
        ],
      },
      {
        title: "4. Entrusted Processing and Third-Party Sharing",
        paragraphs: [
          "We do not sell or rent your personal information, and we do not provide it to third parties for commercial promotion. We share information with third parties only in the following circumstances:",
        ],
        items: [
          "Email: When you contact us at support@wesluma.com, the content of your email, the sender address and information needed to transmit it are processed by our email service provider under its own privacy policy so that we can receive and respond to your message.",
          "TMDB: Film posters and stills on the Site are served directly to your browser by image.tmdb.org. When these images load, request information such as your IP address and User-Agent is sent to TMDB. Our servers also call the TMDB API to retrieve film data.",
          "wsrv.nl: When a TMDB image cannot be loaded directly, or when your visit is detected as coming from a region where those images are unreliable (such as mainland China), the Site may load posters, stills and profile photos through the wsrv.nl image proxy. A small backdrop thumbnail is also always loaded through the proxy to sample the colours behind the header on film pages. In that case, request information such as your IP address, User-Agent and the requested image URL is sent to wsrv.nl and processed under its own privacy policy. Apart from that colour-sampling thumbnail, the proxy is only used after a direct load fails or for visits from those regions.",
          "MDBList and Supabase: Our servers call their APIs to retrieve public ratings, list rankings and award data. These requests do not contain your personal information, and we do not transmit visitor information to them.",
          "Upstash: The Site uses Upstash Redis to store film rating caches and short-lived quota counters. Rating caches do not contain your personal information; quota counters contain the requesting IP address (used to cap how many ratings lookups one source can trigger per day) and are retained for at most 2 days. Upstash processes the relevant data as an infrastructure provider under its own privacy policy.",
          "Vercel Analytics: The Site uses Vercel Analytics to measure page views and referral sources in order to understand how content is used overall. The service sets no cookies and does not identify visitors across sites; the data is processed by Vercel as our hosting and infrastructure provider under its own privacy policy and is not used for targeted advertising.",
          "Vercel Firewall: The Site may use the firewall of its hosting platform Vercel to rate-limit or challenge abnormal traffic. The related request information (such as IP address, request path, browser identifier and TLS fingerprint) is processed by Vercel under its privacy policy and used solely for security.",
          "Legal requirements: We may disclose necessary information where required by laws, regulations or mandatory orders of judicial or administrative authorities, or where necessary to protect the lawful rights and interests of the Site, our users or the public.",
        ],
        paragraphsAfter: [
          "These third parties may apply different processing rules under their own privacy policies. We recommend that you review them before using the relevant services.",
        ],
      },
      {
        title: "5. Cross-Border Transfers",
        paragraphs: [
          "Third parties such as TMDB, wsrv.nl, Upstash, Vercel and our email service provider may be located outside your jurisdiction. When you send us an email or access the Site, information necessary for the purposes described in this Policy may be transferred to other countries or regions and stored or processed there.",
          "We will require the relevant third parties to adopt appropriate data protection measures as required by applicable law. Where applicable law requires separate consent for a cross-border transfer, we will inform you and obtain such consent separately. If you do not agree to such transfers, please do not send us personal information by email; you may also block third-party images through your browser settings, which may affect the display of some pages.",
        ],
      },
      {
        title: "6. Retention and Protection",
        items: [
          "Retention: Cookies remain valid for one year; local storage remains until you clear it; emails and feedback are retained until the matter has been handled or you request deletion; access logs are retained according to our hosting provider's logging policy.",
          "Security measures: We take reasonable technical and organisational measures to protect information against unauthorised access, disclosure, alteration or loss.",
          "Risk notice: The internet is not absolutely secure, and we cannot guarantee absolute security during transmission or storage. If a personal information security incident occurs, we will take remedial measures and fulfil our notification obligations as required by law.",
        ],
      },
      {
        title: "7. Your Rights",
        paragraphs: [
          "To the extent permitted by applicable law, you have the right to:",
        ],
        items: [
          "access and copy the personal information we hold about you;",
          "request correction or supplementation of inaccurate or incomplete information;",
          "request deletion of personal information;",
          "withdraw your consent, without affecting the lawfulness of processing carried out on the basis of consent before the withdrawal;",
          "request an explanation of our personal information processing rules;",
          "where statutory conditions are met, request that your personal information be transferred to a third party designated by you.",
        ],
        paragraphsAfter: [
          "You may submit these requests by email to support@wesluma.com. For security purposes, we may first verify your identity. We will handle and respond within the time limits prescribed by law.",
          "If you believe that our processing of personal information infringes your lawful rights and interests, you may lodge a complaint with a competent supervisory authority or seek other remedies available under applicable law.",
        ],
      },
      {
        title: "8. Protection of Minors",
        paragraphs: [
          "The Site is not directed to children below the age of consent under the laws of their jurisdiction, and we do not knowingly collect personal information from children. Minors below the age of legal majority should use the Site under the guidance of a guardian.",
          "If a guardian becomes aware that a minor has submitted personal information to us without consent, please contact us at support@wesluma.com, and we will delete it promptly in accordance with law.",
        ],
      },
      {
        title: "9. Changes to This Policy",
        paragraphs: [
          "We may revise this Policy from time to time in response to changes in laws and regulations, business adjustments or technical updates. The revised Policy will be published on the Site with an updated date at the top.",
          "For material changes, we will provide a prominent notice on the Site. If a change involves processing based on consent, we will obtain your consent again as required by law.",
        ],
      },
      {
        title: "10. Contact Us",
        paragraphs: [
          "If you have any questions, comments or requests regarding this Policy or our processing of personal information, please contact us at the email address below. We will handle your request promptly and respond within the time limits prescribed by law.",
        ],
        link: CONTACT_LINK,
      },
    ],
  },
  terms: {
    title: "Terms of Use",
    updated: "Last updated and effective: 30 December 2026",
    intro: [
      "Welcome to GFED. These Terms of Use (the “Terms”) constitute an agreement between you and the operator of GFED (the “Site”, “we”, “us” or “our”) governing your access to and use of the Site.",
      "Please read these Terms carefully before using the Site, in particular the disclaimers, limitation of liability and dispute resolution provisions. By accessing or using the Site, you confirm that you have read, understood and agreed to be bound by these Terms. If you do not agree with any part of these Terms, please stop using the Site.",
    ],
    sections: [
      {
        title: "1. Scope and Changes",
        items: [
          "These Terms apply to all pages, features and content provided on the Site.",
          "We may revise these Terms in response to changes in laws, business or technology and publish the revised version on the Site. Revisions take effect on the date of publication; your continued use of the Site constitutes acceptance of the revised Terms.",
          "Minors below the age of legal majority should read these Terms with a guardian and use the Site with the guardian's consent.",
        ],
      },
      {
        title: "2. The Service",
        items: [
          "The Site provides information aggregation and display services, including film records, platform ratings, list rankings, award records and a GFED score calculated from publicly available data.",
          "The Site is not a film distribution, streaming, download or ticketing platform. It does not provide film content itself and does not participate in any film transactions.",
          "The Site is currently provided free of charge. We may change, suspend or discontinue part or all of the Service for operational reasons and will, where possible, provide advance notice on the Site, except as otherwise required by law.",
          "The Site is not affiliated with, authorised by, acting as agent for, cooperating with or endorsed by TMDB, IMDb, MDBList, film list publishers or award bodies, unless expressly stated otherwise.",
        ],
      },
      {
        title: "3. Data and Sources",
        items: [
          "Film records, platform ratings, list rankings and award data on the Site come from third-party public sources and from our own compilation and maintenance, and may be delayed, incomplete, inaccurate or differ between editions.",
          "The GFED score is an editorial calculation based on publicly available data using the algorithm published on the Site. It represents our view only, does not constitute a final assessment of a film's quality, value or market performance, and does not constitute investment, consumer or other professional advice.",
          "We make no express or implied warranty as to the accuracy, completeness, timeliness or fitness of the data. You should independently verify important information and should not rely on the Site's data as your sole basis for decisions.",
          "Award and list data is compiled and maintained by GFED and may contain omissions or errors.",
          "Award and list data is usually updated weekly.",
        ],
      },
      {
        title: "4. Intellectual Property",
        items: [
          "The intellectual property rights in the Site's page design, text, charts, scoring algorithm, data arrangement and other original content belong to us or the relevant rights holders and are protected by law.",
          "Intellectual property rights in film titles, posters, stills, trademarks, list names, award names and other third-party content belong to their respective owners. The Site uses such content only to the extent necessary for information display; such use does not imply any affiliation with or endorsement by the relevant rights holders.",
          "Without our prior written permission, you may not copy, republish, mirror, scrape, bulk download, create derivative databases from, or use the Site's content for commercial purposes, except for reasonable use for personal study, research or non-commercial browsing.",
          "This website uses TMDB and the TMDB APIs but is not endorsed, certified or otherwise approved by TMDB. TMDB and other third-party marks are trademarks of their respective owners.",
        ],
      },
      {
        title: "5. Acceptable Use",
        paragraphs: [
          "You agree to use the Site lawfully and reasonably and not to:",
        ],
        items: [
          "use the Site for any activity that violates laws or regulations, public order or good morals, or infringes the lawful rights of others;",
          "use automated programs, crawlers or other means to make high-frequency requests, bulk scrape or otherwise exceed normal browsing needs;",
          "circumvent or attempt to circumvent access restrictions, security measures or API authentication;",
          "interfere with or disrupt the normal operation of the Site or third-party services, including by introducing malicious code or launching denial-of-service attacks;",
          "remove, obscure or alter copyright, trademark or other rights notices on the Site;",
          "use the Site's APIs, data or content for commercial purposes or resell them to third parties without authorisation.",
        ],
        paragraphsAfter: [
          "If you breach the above, we may restrict access, block requests or take other measures as appropriate, and we reserve the right to pursue legal liability in accordance with law.",
        ],
      },
      {
        title: "6. Third-Party Links and Services",
        paragraphs: [
          "The Site may contain links to third-party websites or services, such as IMDb, TMDB and Letterboxd. Such third-party services are provided and operated independently by their respective operators, who bear sole responsibility for them.",
          "We are not responsible for the content, availability, security or data processing practices of third-party websites or services. When you access a third-party service, you should comply with its terms of service and privacy policy.",
        ],
      },
      {
        title: "7. Disclaimers and Limitation of Liability",
        items: [
          "The Site is provided on an “as is” and “as available” basis. To the maximum extent permitted by law, we make no express or implied warranties regarding the accuracy, reliability, availability, uninterrupted operation or error-free operation of the Site.",
          "To the extent permitted by law, we are not liable for any direct or indirect loss arising from your use of or inability to use the Site, or from reliance on its content.",
          "To the extent permitted by law, our aggregate liability under these Terms or in connection with the Site shall be limited to the direct loss you actually suffer as a result of using the Site; we shall not be liable for indirect, incidental, special, punitive or lost-profit damages.",
          "The above disclaimers and limitations do not apply to liability that cannot be excluded or limited under applicable law, including personal injury or property damage caused by our intentional misconduct or gross negligence.",
        ],
      },
      {
        title: "8. Termination",
        items: [
          "You may stop using the Site at any time.",
          "If you breach these Terms or applicable law, we may suspend or terminate your access to the Site without prior notice.",
          "Upon termination, the provisions on intellectual property, disclaimers and limitation of liability, and dispute resolution shall survive.",
        ],
      },
      {
        title: "9. Dispute Resolution",
        items: [
          "Nothing in these Terms excludes or limits any right that cannot be excluded or limited under the laws of your jurisdiction.",
          "Any dispute arising from these Terms or your use of the Site shall first be resolved through friendly negotiation. If negotiation fails, either party may bring a lawsuit before a court of competent jurisdiction.",
        ],
      },
      {
        title: "10. Miscellaneous",
        items: [
          "These Terms constitute the entire agreement between the parties regarding the use of the Site and supersede any prior oral or written statements on the same subject.",
          "If any provision of these Terms is held invalid or unenforceable, the validity of the remaining provisions shall not be affected.",
          "The English version of these Terms shall prevail. Translations into other languages, including the Chinese version, are provided for convenience only.",
        ],
      },
      {
        title: "11. Contact Us",
        paragraphs: [
          "If you have any questions about these Terms, please contact us at the email address below.",
        ],
        link: CONTACT_LINK,
      },
    ],
  },
};

export function getLegal(locale: Locale): LegalTexts {
  return locale === "en" ? en : zh;
}
