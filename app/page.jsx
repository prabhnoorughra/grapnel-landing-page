import { Plus } from "lucide-react";
import { links, contact } from "./_startup/links";
import Markets from "./_startup/markets";
import { FundingFlow, Benefits } from "./_startup/diagrams";
import Operations from "./_startup/operations";
import Guide from "./_startup/guide";
import s from "./_startup/site.module.css";

const questions = [
  ['What is Grapnel?', 'One API to offer stocks, ETFs, perpetual futures and equity options inside your app.'],
  ['Do we need crypto infrastructure?', 'No. Wallets, funding and conversion are handled through the integration.'],
  ['Can we start with one product?', 'Yes. Start with one market and add others when you’re ready.'],
  ['Can customers fund and withdraw in fiat?', 'Yes. Fiat deposits and withdrawals are part of the flow.'],
  ['Where is Grapnel available?', 'Availability varies by market. Tell us where you operate and we’ll confirm.']
];

export default function Home() {
  return <main id="main" className={s.site}>
    <Markets/>
    <FundingFlow/>
    <Benefits/>
    <Operations/>
    <Guide/>
    <section className={s.faq} id="faqs">
      <h2>FAQs</h2>
      <div>{questions.map(([title,answer])=><details key={title}>
        <summary>{title}<Plus size={19} aria-hidden="true"/></summary>
        <p>{answer}</p>
      </details>)}</div>
    </section>
    <footer className={s.end}>
      <a href="#top" aria-label="Grapnel — back to top"><img src="/grapnel.png" width="99" height="25" alt="Grapnel"/></a>
      <nav aria-label="Footer">
        {links.map(([name,url]) => <a key={name} href={url}>{name}</a>)}
        <a href={contact}>Contact</a>
      </nav>
      <span>© 2026 Grapnel</span>
    </footer>
  </main>;
}
