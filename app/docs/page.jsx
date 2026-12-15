import { ArrowUpRight } from "lucide-react";
import { contact, docs } from "../_startup/links";
import Console from "./console";
import s from "./docs.module.css";

export const metadata = {
  title: "Developer console | Grapnel",
  description: "Build Grapnel API requests and learn how to connect accounts, orders and holdings.",
};

export default function Developers() {
  return <main className={s.docs} id="console">
    <div className={s.bar}>
      <a href="/"><img className="logo" src="/grapnel.png" alt="Grapnel" width="118" height="30"/></a>
      <a href={process.env.NEXT_PUBLIC_CONSOLE_URL || contact}>
        {process.env.NEXT_PUBLIC_CONSOLE_URL ? "Partner dashboard" : "Request access"} <ArrowUpRight size={16}/>
      </a>
    </div>
    <div className={s.layout}>
      <aside>
        <a href="#console">Developer console</a>
        <a href="#authentication">Authentication</a>
        <a href="#accounts">Customer accounts</a>
        <a href="#orders">Orders and holdings</a>
        <a href="#webhooks">Webhooks</a>
      </aside>
      <article>
        <h1>Developer console</h1>
        <p>Choose an endpoint and copy the command to your server. Set <code>GRAPNEL_API_URL</code> to your API base URL without a trailing slash.</p>
        <Console/>
        <a href={docs}>Read the full API docs <ArrowUpRight size={16}/></a>
        <h2 id="authentication">Authentication</h2>
        <p>Store your key in <code>GRAPNEL_API_KEY</code> on the server. Use <code>GET /v1/me</code> to check the account and permissions attached to the key. Never put a secret key in client code.</p>
        <h2 id="accounts">Customer accounts</h2>
        <p>Use <code>partner_user_id</code> to match your users to Grapnel customers. List provider accounts to find the account ID for a customer. Use that ID to retrieve positions and balances.</p>
        <h2 id="orders">Orders and holdings</h2>
        <p>Submit orders to <code>POST /v1/orders</code> with a unique <code>Idempotency-Key</code> for each order. Reuse it when retrying the same request. Retrieve the order by ID to check its status, then read its fills for execution prices and quantities.</p>
        <h2 id="webhooks">Webhooks</h2>
        <p>Register your HTTPS endpoint in the dashboard. Verify the signature before processing an event, and deduplicate events by ID. Check the delivery history for failed requests.</p>
      </article>
    </div>
  </main>;
}
