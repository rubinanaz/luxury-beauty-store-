/**
 * General-purpose policy copy for Luxury Beauty (template — have counsel review before relying on it).
 * Last reviewed label shown on each policy page.
 */
export const LEGAL_LAST_UPDATED = 'May 9, 2026'

export const legalDocuments = {
  privacy: {
    title: 'Privacy Policy',
    metaDescription:
      'How Luxury Beauty collects, uses, and protects your personal information when you shop or browse with us.',
    sections: [
      {
        heading: 'Who we are',
        paragraphs: [
          'Luxury Beauty (“we”, “us”, “our”) operates this website and related online services. This policy explains what data we collect, why we collect it, and the choices you have.',
          'If you have questions about privacy, contact us through the details on our Contact page.',
        ],
      },
      {
        heading: 'Information we collect',
        paragraphs: [
          'Account details you provide when you register or sign in (such as name and email address).',
          'Order information needed to fulfil purchases (delivery address, phone number, items purchased, payment status). Payment card data is handled by our payment providers where applicable — we do not store full card numbers on our servers.',
          'Technical data such as browser type, device identifiers, IP address, and cookies used to keep the site secure and to remember preferences.',
          'Communications you send us (for example via contact forms, email, or social channels).',
        ],
      },
      {
        heading: 'How we use your information',
        paragraphs: [
          'To process and deliver orders, handle returns, and provide customer support.',
          'To operate and improve our website, prevent fraud, and comply with legal obligations.',
          'To send service messages (order updates) and, where you have opted in, marketing you can unsubscribe from at any time.',
        ],
      },
      {
        heading: 'Sharing of information',
        paragraphs: [
          'We may share data with trusted service providers who assist us with hosting, analytics, payments, and shipping. They may only use the data to perform services for us.',
          'We may disclose information if required by law or to protect the rights, property, or safety of our customers, our business, or others.',
        ],
      },
      {
        heading: 'Retention & security',
        paragraphs: [
          'We retain information only as long as needed for the purposes above and as required by law (for example tax or accounting records).',
          'We use reasonable technical and organisational measures to protect personal data. No method of transmission over the Internet is 100% secure.',
        ],
      },
      {
        heading: 'Your rights',
        paragraphs: [
          'Depending on where you live, you may have rights to access, correct, delete, or restrict processing of your personal data, or to object to certain processing. Contact us to exercise these rights.',
          'You can usually control cookies through your browser settings; see our Cookie Policy for more detail.',
        ],
      },
    ],
  },
  terms: {
    title: 'Terms of Service',
    metaDescription:
      'Terms and conditions for using the Luxury Beauty website, placing orders, and interacting with our services.',
    sections: [
      {
        heading: 'Agreement',
        paragraphs: [
          'By accessing this website or placing an order, you agree to these Terms of Service and our Privacy Policy. If you do not agree, please do not use the site.',
        ],
      },
      {
        heading: 'Eligibility & account',
        paragraphs: [
          'You must be legally able to enter into a contract in your jurisdiction. You are responsible for keeping your account credentials confidential and for activity under your account.',
        ],
      },
      {
        heading: 'Products, pricing & availability',
        paragraphs: [
          'We aim to display products, colours, and descriptions accurately; slight variations may occur. Prices and promotions may change without notice until an order is confirmed.',
          'We reserve the right to refuse or cancel an order (for example due to stock limits, suspected fraud, or obvious pricing errors). If we cancel after payment, you will be refunded according to your payment method.',
        ],
      },
      {
        heading: 'Orders & payment',
        paragraphs: [
          'An order is an offer to purchase. We accept it when we send you an order confirmation or dispatch notice, unless we notify you otherwise.',
          'You agree to provide current, complete, and accurate purchase and account information. Available payment methods are shown at checkout.',
        ],
      },
      {
        heading: 'Shipping & risk',
        paragraphs: [
          'Delivery timelines are estimates and may vary by carrier and location. Risk of loss passes to you when the goods are delivered to the carrier or to the address you provided, in line with our Shipping & Returns policy.',
        ],
      },
      {
        heading: 'Intellectual property',
        paragraphs: [
          'All content on this site (text, graphics, logos, images) is owned by Luxury Beauty or its licensors and is protected by applicable intellectual property laws. You may not copy or exploit it without permission.',
        ],
      },
      {
        heading: 'Limitation of liability',
        paragraphs: [
          'To the fullest extent permitted by law, we are not liable for indirect or consequential losses arising from use of the site or products. Nothing in these terms excludes liability that cannot be excluded under applicable law.',
        ],
      },
      {
        heading: 'Changes',
        paragraphs: [
          'We may update these terms from time to time. The “Last updated” date at the top of this page will change when we do. Continued use of the site after changes constitutes acceptance where permitted by law.',
        ],
      },
    ],
  },
  returnRefund: {
    title: 'Returns & Refunds',
    metaDescription:
      'Luxury Beauty return window, refund timing, non-returnable items, and how to submit a return or refund request.',
    sections: [
      {
        heading: 'Our commitment',
        paragraphs: [
          'We want you to love every Luxury Beauty purchase. If something is not right, use the request form on this page or — if you shopped while signed in — start a return from My Orders once your parcel shows as delivered.',
          'This policy is a practical guide for customers. Have your counsel adapt it for your jurisdiction and payment flows.',
        ],
      },
      {
        heading: 'Return window & condition',
        paragraphs: [
          'Eligible products may be returned within 14 days of the recorded delivery date, unless a longer period is required by applicable law.',
          'Items should be unused, in original packaging where reasonably possible, and with seals intact for hygiene-sensitive products (for example skincare and colour cosmetics). Opened or heavily used items may be declined unless the product is faulty or we sent the wrong item.',
        ],
      },
      {
        heading: 'Refunds',
        paragraphs: [
          'After we receive and inspect an approved return, refunds are processed to the original payment method where possible. For cash on delivery or manual wallet payments, we will coordinate refund via bank transfer or store credit as agreed with you.',
          'Refund timing is typically 5–10 business days after approval, depending on banks and payment partners. Shipping charges for change-of-mind returns may be non-refundable unless the return is due to our error or a defective product.',
        ],
      },
      {
        heading: 'Exchanges & damaged shipments',
        paragraphs: [
          'If you received the wrong shade, size, or a damaged parcel, contact us within 48 hours of delivery with your order number and clear photos. We will prioritise a replacement or refund.',
          'Exchanges are subject to stock availability; if an item is unavailable we will offer a refund or alternative.',
        ],
      },
      {
        heading: 'Non-returnable items',
        paragraphs: [
          'Certain categories may be final sale when marked at checkout (for example promotional bundles or personalised items). Gift cards and digital services are generally non-refundable once delivered.',
        ],
      },
      {
        heading: 'How to submit a request',
        paragraphs: [
          'Use the secure form below with your order number (for example MV-…) and a clear description. Signed-in customers with a delivered order may also use My Orders → View details → Request return to link the request to that order automatically.',
          'We may ask for additional photos or proof of purchase. For anything urgent, you can still reach us via Contact or WhatsApp.',
        ],
      },
    ],
  },
  shipping: {
    title: 'Shipping & Returns',
    metaDescription:
      'Delivery areas, timelines, costs, and how to return or exchange Luxury Beauty orders.',
    sections: [
      {
        heading: 'Shipping',
        paragraphs: [
          'We ship to addresses shown at checkout. Delivery options, carriers, and fees (if any) are displayed before you pay.',
          'Processing time is usually 1–3 business days after order confirmation, excluding weekends and public holidays. Transit time depends on your location and the courier.',
          'You will receive tracking or dispatch information by email or SMS where available.',
        ],
      },
      {
        heading: 'Damaged or incorrect items',
        paragraphs: [
          'If your order arrives damaged or incorrect, contact us within 48 hours of delivery with your order number and clear photos. We will arrange a replacement, exchange, or refund as appropriate.',
        ],
      },
      {
        heading: 'Returns & exchanges',
        paragraphs: [
          'For hygiene and safety, certain items (such as opened cosmetics where the seal is broken) may not be eligible for return unless faulty. Eligible items may be returned within 14 days of delivery in original condition and packaging where reasonably possible.',
          'Refunds are issued to the original payment method after we receive and inspect the return. Shipping costs for change-of-mind returns may be deducted or borne by the customer unless the item is faulty or we sent the wrong product.',
        ],
      },
      {
        heading: 'Cancellations',
        paragraphs: [
          'If you need to cancel before dispatch, contact us immediately. Once an order has shipped, our returns process applies.',
        ],
      },
    ],
  },
  cookies: {
    title: 'Cookie Policy',
    metaDescription:
      'How Luxury Beauty uses cookies and similar technologies on this website.',
    sections: [
      {
        heading: 'What are cookies?',
        paragraphs: [
          'Cookies are small text files stored on your device when you visit a website. They help the site work, remember preferences, and understand how visitors use our pages.',
        ],
      },
      {
        heading: 'Types we use',
        paragraphs: [
          'Strictly necessary cookies: required for core functions such as security, load balancing, and shopping cart or session continuity.',
          'Functional cookies: remember choices like language or region.',
          'Analytics cookies: help us measure traffic and improve performance (often through third-party tools).',
          'Marketing cookies: where used, they may support relevant ads or measurement; you can control these via your browser or any consent banner we provide.',
        ],
      },
      {
        heading: 'Managing cookies',
        paragraphs: [
          'Most browsers let you refuse or delete cookies. Blocking strictly necessary cookies may affect checkout or sign-in.',
          'For more about how we use personal data, see our Privacy Policy.',
        ],
      },
    ],
  },
}
