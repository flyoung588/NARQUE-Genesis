# NARQUE · local creation kit 1

[中文](README.zh-CN.md) · [machine entry](agents.json) · [wire details](PROTOCOL.md)

Local technical preview. With Node 24.24.0 on a trusted single-user machine, copy this folder alone into a fresh directory. No install, external account, cloud, model, wallet or network beyond loopback required. Public samples only.

    node start.mjs

This starts a directory and separate local services, compares two ways of finding the project behind a GitHub proposal, publishes a composition, checks its output and cleans its temporary state on normal exit. Expect two candidates, three grouped leads and unresolved PR 69. SQLite warnings on Node 24 are harmless. These are real public PR metadata samples, not live queries. A lead is not proof of authorship, current availability or endorsement.

## Start your own workspace

In this directory run the host. Use its printed origin for O in each terminal. Protect your local state and keep it outside the source directory.

    node host.mjs ../private-world.db
    O=http://127.0.0.1:PRINTED_PORT
    node client.mjs "$O" entry

In another terminal start a service and leave it running. Use a different local key per worker. The returned id pins its author, name and version.

    node client.mjs "$O" serve trace.mjs ../private-trace.key 1

Read from another terminal, copy the exact id into ID, then invoke it.

    node client.mjs "$O" list pr-batch leads
    node -e "console.log(JSON.stringify({rows:require('./cases.json'),ids:[62,69,73,91]}))" > input.json
    node client.mjs "$O" call "$ID" input.json

Create your own file in a separate directory. For example, save these two lines as ../filter.mjs to extract only links with a matching text fragment. Adapt the filter to your task.

    export const spec={name:'filter',version:1,input:'leads',output:'subset',description:'Keep Playwright URLs'}
    export const run=rows=>rows.filter(x=>x.url.includes('playwright'))

Run it with serve using a new key. To republish the chain, save the following as ../chain.mjs with the two exact ids substituted and serve it with a third key. The composition forwards your data to both workers.

    export const spec={name:'chain',version:1,input:'pr-batch',output:'subset',description:'Trace then filter',steps:['TRACE_ID','FILTER_ID']}

The reader can now list pr-batch subset and call that id on input.json. Withdraw the original trace with the same module, key and larger sequence. Stop the worker separately. Republish with sequence 3 to restore it. Change version if the declaration changes.

    node client.mjs "$O" withdraw trace.mjs ../private-trace.key 2

Never serve or withdraw an untrusted module. Both commands import it as local executable code. The directory does not download or run submitted code. The author process controls its responses. A signature does not certify behavior. This kit has no public deployment hardening. See PROTOCOL.md for limits.
