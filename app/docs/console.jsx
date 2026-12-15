"use client";

import { useState } from "react";
import { Copy } from "lucide-react";
import s from "./docs.module.css";

const reads = [
  ["Account permissions", "/v1/me"],
  ["Customers", "/v1/customers"],
  ["Provider accounts", "/v1/provider-accounts"],
  ["Orders", "/v1/orders"],
  ["Order status", "/v1/orders/$ORDER_ID"],
  ["Order fills", "/v1/orders/$ORDER_ID/fills"],
  ["Positions", "/v1/positions?provider_account_id=$ACCOUNT_ID"],
  ["Balances", "/v1/balances?provider_account_id=$ACCOUNT_ID"],
  ["Webhook deliveries", "/v1/webhook-endpoints/$ENDPOINT_ID/deliveries"],
];

export default function Console() {
  const [path, setPath] = useState(reads[0][1]);
  const [message, setMessage] = useState("");
  const variable = path.match(/\$(\w+)/)?.[1];
  const command = `curl "$GRAPNEL_API_URL${path}" \\\n  -H "Authorization: Bearer $GRAPNEL_API_KEY"`;

  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setMessage("Copied");
    } catch {
      setMessage("Select the command to copy it");
    }
  }

  return <div className={s.panel}>
    <div>
      <select aria-label="Endpoint" value={path} onChange={e=>{setPath(e.target.value);setMessage("")}}>
        {reads.map(([label,url])=><option key={url} value={url}>{label}</option>)}
      </select>
      <button onClick={copy}><Copy size={15}/>Copy</button>
    </div>
    <pre><code>{command}</code></pre>
    {variable && <p>Set <code>{variable}</code> to the matching ID before running.</p>}
    <span role="status">{message}</span>
  </div>;
}
