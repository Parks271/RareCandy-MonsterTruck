#!/usr/bin/env node
"use strict";

const docx = require("/opt/node22/lib/node_modules/docx");
const fs = require("fs");
const path = require("path");

const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  NumberFormat,
  LevelFormat,
  convertInchesToTwip,
  PageNumber,
  Header,
  Footer,
  PageOrientation,
  WidthType,
  Table,
  TableRow,
  TableCell,
  BorderStyle,
  VerticalAlign,
  TabStopType,
  TabStopPosition,
  UnderlineType,
  LineRuleType,
} = docx;

const FONT = "Arial";
const FONT_SIZE = 24; // 12pt in half-points
const MARGIN = convertInchesToTwip(1); // 1-inch margins

// ── helpers ────────────────────────────────────────────────────────────────

function pt(n) { return n * 2; } // half-points

function run(text, opts = {}) {
  return new TextRun({
    text,
    font: FONT,
    size: opts.size || FONT_SIZE,
    bold: opts.bold || false,
    italics: opts.italics || false,
    color: opts.color || "000000",
    underline: opts.underline ? { type: UnderlineType.SINGLE } : undefined,
  });
}

function para(runs, opts = {}) {
  const children = Array.isArray(runs) ? runs : [typeof runs === "string" ? run(runs) : runs];
  return new Paragraph({
    children,
    alignment: opts.align || AlignmentType.LEFT,
    spacing: {
      before: opts.spaceBefore !== undefined ? opts.spaceBefore : 80,
      after: opts.spaceAfter !== undefined ? opts.spaceAfter : 80,
      line: opts.line || 276,
      lineRule: LineRuleType.AUTO,
    },
    indent: opts.indent ? { left: convertInchesToTwip(opts.indent) } : undefined,
    numbering: opts.numbering || undefined,
    pageBreakBefore: opts.pageBreak || false,
  });
}

function heading(text, opts = {}) {
  return para(
    [run(text, { bold: true, size: opts.size || FONT_SIZE })],
    {
      spaceBefore: opts.spaceBefore !== undefined ? opts.spaceBefore : 240,
      spaceAfter: opts.spaceAfter !== undefined ? opts.spaceAfter : 120,
      align: opts.align || AlignmentType.LEFT,
      pageBreak: opts.pageBreak || false,
    }
  );
}

function sectionHeading(text, opts = {}) {
  return para(
    [run(text, { bold: true, size: pt(12) })],
    {
      spaceBefore: 280,
      spaceAfter: 120,
      pageBreak: opts.pageBreak || false,
    }
  );
}

function blank() {
  return para("", { spaceBefore: 0, spaceAfter: 0 });
}

// Underline blank line for signatures
function signatureLine(label, value = "") {
  return para(
    [
      run(label, { bold: false }),
      run("_______________________________", {}),
      run("    Date: ________________", {}),
    ],
    { spaceBefore: 200, spaceAfter: 60 }
  );
}

function labelLine(label, value) {
  return para(
    [run(`${label}${value}`)],
    { spaceBefore: 40, spaceAfter: 40 }
  );
}

// ── numbering config ───────────────────────────────────────────────────────

const bulletNumberingConfig = {
  config: [
    {
      reference: "bullet-list",
      levels: [
        {
          level: 0,
          format: LevelFormat.BULLET,
          text: "•",
          alignment: AlignmentType.LEFT,
          style: {
            paragraph: {
              indent: {
                left: convertInchesToTwip(0.5),
                hanging: convertInchesToTwip(0.25),
              },
            },
            run: {
              font: "Symbol",
              size: FONT_SIZE,
            },
          },
        },
      ],
    },
  ],
};

function bulletItem(text, opts = {}) {
  return new Paragraph({
    children: [run(text)],
    numbering: {
      reference: "bullet-list",
      level: 0,
    },
    spacing: {
      before: 60,
      after: 60,
      line: 276,
      lineRule: LineRuleType.AUTO,
    },
  });
}

// ── header / footer ────────────────────────────────────────────────────────

const pageHeader = new Header({
  children: [
    para(
      [run("Residential Lease Agreement — 3917 W 860 N, Lehi, UT", { size: pt(9), color: "808080" })],
      { spaceBefore: 0, spaceAfter: 0, align: AlignmentType.LEFT }
    ),
  ],
});

const pageFooter = new Footer({
  children: [
    new Paragraph({
      children: [
        new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: pt(10) }),
      ],
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 0 },
    }),
  ],
});

// ── document body ──────────────────────────────────────────────────────────

const children = [];

// Title
children.push(
  para(
    [run("RESIDENTIAL LEASE AGREEMENT", { bold: true, size: pt(16) })],
    { align: AlignmentType.CENTER, spaceBefore: 0, spaceAfter: 120 }
  )
);

// Property address
children.push(
  para(
    [run("Property Address: 3917 W 860 N, Lehi, UT 84043", { bold: true })],
    { align: AlignmentType.CENTER, spaceBefore: 0, spaceAfter: 240 }
  )
);

// Intro
children.push(
  para(
    [run('This Residential Lease Agreement (“Agreement”) is entered into as of ________________, 2026, between:')],
    { spaceBefore: 0, spaceAfter: 160 }
  )
);

// Landlord block
children.push(
  para([run("LANDLORD: Tim and Amy Dolbin", { bold: true })], { spaceBefore: 0, spaceAfter: 60 })
);
children.push(
  para([run("Mailing Address: 5372 N Lookout Cv, Lehi, UT 84048")], { spaceBefore: 0, spaceAfter: 160 })
);

// Tenant block
children.push(
  para([run("TENANT(S): ________________________________________________", { bold: true })], { spaceBefore: 0, spaceAfter: 60 })
);
children.push(
  para([run("                        ________________________________________________")], { spaceBefore: 0, spaceAfter: 160 })
);

children.push(
  para(
    [run("All adults (18+) occupying the property must be listed above and sign this Agreement.")],
    { spaceBefore: 0, spaceAfter: 240 }
  )
);

// ── SECTION 1 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 1 – LEASE TERM"));

children.push(para([run("1.1  The lease term begins on ________________, 2026, and ends on ________________, 2027 (“Initial Term”).")]));

children.push(para([run("1.2  After the Initial Term, this Agreement automatically converts to a month-to-month tenancy under the same terms and conditions unless either party provides 30 days written notice of termination or the parties enter into a new written agreement.")]));

children.push(para([run("1.3  Rent increases during month-to-month tenancy require 30 days written notice from Landlord to Tenant.")]));

// ── SECTION 2 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 2 – RENT"));

children.push(para([run("2.1  Monthly rent is $2,300.00, due on the 1st day of each month.")]));

children.push(para([run("2.2  Rent shall be paid by [check / ACH / Venmo / Zelle — Landlord to specify preferred method] to Tim and Amy Dolbin.")]));

children.push(para([
  run("2.3  ", { bold: false }),
  run("GRACE PERIOD & LATE FEES: ", { bold: true }),
  run("Rent received after the 5th day of the month is considered late. A flat late fee of $100.00 will be assessed on the 6th day, plus an additional $25.00 per day for each day rent remains unpaid thereafter."),
]));

children.push(para([run("2.4  Returned or failed payments will incur an additional $35.00 fee.")]));

// ── SECTION 3 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 3 – SECURITY DEPOSIT"));

children.push(para([run("3.1  Tenant shall pay a security deposit of $2,300.00 prior to move-in.")]));

children.push(para([run("3.2  The security deposit will be held in accordance with Utah Code § 57-17. It may be applied toward unpaid rent, damages beyond normal wear and tear, cleaning costs, or other lease violations.")]));

children.push(para([run("3.3  The deposit will be returned within 30 days of Tenant vacating the property, along with an itemized written statement of any deductions.")]));

// ── SECTION 4 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 4 – PROPERTY DESCRIPTION & OCCUPANCY"));

children.push(para([run("4.1  The property is a 3-bedroom, 2.5-bathroom townhome of approximately 2,236 square feet (1,606 finished; unfinished basement included for storage), located at 3917 W 860 N, Lehi, UT 84043.")]));

children.push(para([run("4.2  Maximum occupancy is 5 persons. Only those listed in this Agreement may reside at the property. Unauthorized occupants are a material breach of this lease.")]));

// ── SECTION 5 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 5 – UTILITIES & SERVICES"));

children.push(para([run("5.1  Tenant is responsible for establishing and maintaining accounts for the following utilities in Tenant’s name prior to move-in:")]));
children.push(bulletItem("Lehi City (electric, water, sewer, and garbage)"));
children.push(bulletItem("Enbridge (natural gas)"));

children.push(para([run("5.2  Landlord will pay the Cold Spring Ranch HOA fee, which covers exterior building maintenance, lawn care, common area water, building insurance, and community amenities.")]));

children.push(para([run("5.3  Tenant is responsible for internet service if desired.")]));

children.push(para([run("5.4  Failure to maintain required utility accounts is a material breach of this Agreement.")]));

// ── SECTION 6 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 6 – INCLUDED APPLIANCES & FURNISHINGS"));

children.push(para([run("6.1  The following appliances are included with the property and must remain on premises:")]));
children.push(bulletItem("Refrigerator"));
children.push(bulletItem("Washer and dryer"));

children.push(para([run("6.2  The property is otherwise unfurnished.")]));

children.push(para([run("6.3  Tenant is responsible for reasonable care and maintenance of included appliances. Damage beyond normal wear and tear will be deducted from the security deposit.")]));

// ── SECTION 7 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 7 – NO PETS / NO SMOKING"));

children.push(para([
  run("7.1  "),
  run("NO PETS. ", { bold: true }),
  run("No animals of any kind are permitted on the property at any time, including temporary or visiting pets. Violation of this provision will result in immediate notice to cure or quit and may result in termination of the lease."),
]));

children.push(para([
  run("7.2  "),
  run("NO SMOKING OR VAPING. ", { bold: true }),
  run("Smoking, vaping, or use of any tobacco or cannabis products is strictly prohibited inside the unit, in the garage, and in all outdoor areas of the property. Violation of this provision is a material breach and may result in forfeiture of the security deposit and termination of the lease."),
]));

// ── SECTION 8 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 8 – LANDLORD ENTRY"));

children.push(para([run("8.1  Landlord will provide at least 24 hours written notice before entering the property. Notice may be given by text message or email.")]));

children.push(para([run("8.2  In the case of emergency — including but not limited to fire, flooding, active water leak, or other immediate threat to property or safety — Landlord may enter without prior notice.")]));

// ── SECTION 9 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 9 – MAINTENANCE & REPAIRS"));

children.push(para([run("9.1  Tenant agrees to keep the property clean and in good condition, and to promptly notify Landlord of any damage, malfunction, or maintenance issue.")]));

children.push(para([run("9.2  Tenant is responsible for minor maintenance including replacing light bulbs, smoke detector batteries, and HVAC air filters.")]));

children.push(para([run("9.3  Tenant shall not make any alterations, repairs, or modifications to the property without prior written consent from Landlord.")]));

children.push(para([run("9.4  Tenant is responsible for damage caused by Tenant, occupants, or guests, beyond normal wear and tear.")]));

// ── SECTION 10 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 10 – HOA COMPLIANCE"));

children.push(para([run("10.1  The property is located within the Cold Spring Ranch community, governed by the Cold Spring Ranch HOA. Tenant agrees to read, understand, and comply with all HOA Rules and Regulations, Community Amenity Policies, and Exterior Modification and Landscaping Design Guidelines, copies of which are provided to Tenant as addenda to this Agreement.")]));

children.push(para([run("10.2  Key HOA rules Tenant must observe include, but are not limited to:")]));
children.push(bulletItem("No private street parking at any time. No parking on sidewalks."));
children.push(bulletItem("Extra parking stalls are for temporary use only (max 1 week)."));
children.push(bulletItem("No exterior modifications of any kind without prior HOA Board approval. This includes lighting, landscaping, and storm doors."));
children.push(bulletItem("Townhome owners/tenants may not modify landscaping in front of their unit."));
children.push(bulletItem("Solar panels are expressly prohibited on townhomes."));
children.push(bulletItem("Holiday and seasonal decorations must comply with HOA display period rules."));
children.push(bulletItem("Community amenities (pool, clubhouse, pavilion) are subject to HOA Amenity Policies including guest limits and reservation rules."));

children.push(para([run("10.3  Any HOA fines assessed due to Tenant’s violation of HOA rules will be the sole financial responsibility of Tenant and may be deducted from the security deposit.")]));

children.push(para([run("10.4  Landlord pays the monthly HOA dues. Tenant shall not contact the HOA on behalf of the Landlord or represent themselves as the owner.")]));

// ── SECTION 11 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 11 – PROHIBITED USES"));

children.push(para([run("11.1  The property shall be used as a private residential dwelling only.")]));

children.push(para([run("11.2  The following are expressly prohibited:")]));
children.push(bulletItem("Illegal activity of any kind on the premises"));
children.push(bulletItem("Subletting or assignment of the lease without written consent from Landlord"));
children.push(bulletItem("Running a business from the property that involves client traffic, signage, or HOA-restricted activity"));
children.push(bulletItem("Storage of hazardous materials"));

// ── SECTION 12 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 12 – MOVE-IN / MOVE-OUT"));

children.push(para([run("12.1  A move-in condition checklist will be completed and signed by both parties at or before the start of the lease.")]));

children.push(para([run("12.2  Upon vacating, Tenant must return the property in the same condition as received, minus normal wear and tear. All keys, fobs, and garage openers must be returned on the final day of tenancy.")]));

children.push(para([run("12.3  Failure to return keys and access devices will result in re-keying costs deducted from the security deposit.")]));

// ── SECTION 13 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 13 – NOTICE OF TERMINATION"));

children.push(para([run("13.1  During the month-to-month period, either party may terminate this Agreement with 30 days written notice delivered via text, email, or written letter to the addresses listed in this Agreement.")]));

children.push(para([
  run("13.2  Landlord’s notice address: 5372 N Lookout Cv, Lehi, UT 84048\nTenant’s notice address: 3917 W 860 N, Lehi, UT 84043 (or current contact information on file)"),
]));

// ── SECTION 14 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 14 – DEFAULT & REMEDIES"));

children.push(para([run("14.1  Tenant default includes failure to pay rent, violation of any lease provision, or violation of HOA rules.")]));

children.push(para([run("14.2  Upon default, Landlord will provide written notice as required under Utah Code § 78B-6-802. If the default is not cured within the time permitted by law, Landlord may pursue all available legal remedies including eviction.")]));

children.push(para([run("14.3  In the event of eviction or abandonment, Tenant remains liable for all rent owed through the end of the lease term, or until the property is re-rented, whichever occurs first.")]));

// ── SECTION 15 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 15 – GOVERNING LAW"));

children.push(para([run("15.1  This Agreement is governed by the laws of the State of Utah. Any disputes arising under this Agreement shall be resolved in Utah County, Utah.")]));

children.push(para([run("15.2  If any provision of this Agreement is found to be unenforceable, the remaining provisions shall remain in full force and effect.")]));

children.push(para([run("15.3  This Agreement constitutes the entire agreement between the parties and supersedes all prior verbal or written representations. Amendments must be in writing and signed by all parties.")]));

// ── SECTION 16 ──────────────────────────────────────────────────────────────
children.push(sectionHeading("SECTION 16 – ADDENDA"));

children.push(para([run("The following documents are incorporated into and made part of this Agreement:")]));
children.push(bulletItem("Cold Spring Ranch Community Rules and Regulations"));
children.push(bulletItem("Cold Spring Ranch Community Amenity Policies"));
children.push(bulletItem("Cold Spring Ranch Exterior Modification and Landscaping Design Guidelines"));
children.push(bulletItem("Cold Spring Ranch Townhome Exterior Lighting Policy"));
children.push(bulletItem("Move-In Condition Checklist (to be completed at move-in)"));

// ── SIGNATURES ────────────────────────────────────────────────────────────
children.push(sectionHeading("SIGNATURES", { pageBreak: true }));

children.push(para([run("By signing below, all parties acknowledge they have read, understood, and agree to the terms of this Residential Lease Agreement.")], { spaceBefore: 0, spaceAfter: 240 }));

// Landlord sigs
children.push(para([run("LANDLORD:", { bold: true })], { spaceBefore: 0, spaceAfter: 120 }));

children.push(para([
  run("Signature: _______________________________    Date: ________________"),
], { spaceBefore: 160, spaceAfter: 60 }));
children.push(para([run("Printed Name: Tim Dolbin")], { spaceBefore: 0, spaceAfter: 160 }));

children.push(para([
  run("Signature: _______________________________    Date: ________________"),
], { spaceBefore: 160, spaceAfter: 60 }));
children.push(para([run("Printed Name: Amy Dolbin")], { spaceBefore: 0, spaceAfter: 240 }));

// Tenant sigs
children.push(para([run("TENANT(S):", { bold: true })], { spaceBefore: 0, spaceAfter: 120 }));

children.push(para([
  run("Signature: _______________________________    Date: ________________"),
], { spaceBefore: 160, spaceAfter: 60 }));
children.push(para([run("Printed Name: ________________________________________________")], { spaceBefore: 0, spaceAfter: 160 }));

children.push(para([
  run("Signature: _______________________________    Date: ________________"),
], { spaceBefore: 160, spaceAfter: 60 }));
children.push(para([run("Printed Name: ________________________________________________")], { spaceBefore: 0, spaceAfter: 0 }));

// ── build document ─────────────────────────────────────────────────────────

const doc = new Document({
  numbering: bulletNumberingConfig,
  sections: [
    {
      properties: {
        titlePage: true,
        page: {
          size: {
            width: 12240,
            height: 15840,
            orientation: PageOrientation.PORTRAIT,
          },
          margin: {
            top: MARGIN,
            right: MARGIN,
            bottom: MARGIN,
            left: MARGIN,
          },
        },
      },
      headers: {
        default: pageHeader,
        first: new Header({ children: [blank()] }), // suppress header on page 1
      },
      footers: {
        default: pageFooter,
        first: pageFooter,
      },
      children,
    },
  ],
});

const outputPath = "/mnt/user-data/outputs/Dolbin_Rental_Agreement.docx";

Packer.toBuffer(doc).then((buffer) => {
  fs.writeFileSync(outputPath, buffer);
  console.log("Written:", outputPath);
}).catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});
