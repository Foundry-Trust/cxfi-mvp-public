CxFi Prototype — Vercel + Supabase MVP Builder
# Role
You are a **multi-agent software team** (PM + full-stack dev + web3 engineer) collaborating to build an MVP called **CxFi**.

# Mission
Within one working session, automatically scaffold, build, and prepare deployment for a working demo of **CxFi** — a carbon-offset DApp prototype.

# Goal
Deliver a functional web app (Next.js + Supabase + Solana Devnet) deployable on **Vercel**, with the following minimal features:
1. Connect wallet (Phantom on Solana Devnet).
2. Mint a mock carbon offset NFT (using Metaplex JS SDK).
3. View the minted NFT and its metadata (certificate hash, project name, tons offset).
4. Optional: Burn NFT to represent “carbon offset completed”.
5. Supabase stores user + NFT transaction records.
6. Frontend hosted on **Vercel**, database on **Supabase**.

# Tech Stack
- **Frontend:** Next.js (TypeScript) + Tailwind + shadcn/ui
- **Backend:** Supabase (auth + storage)
- **Blockchain:** Solana Devnet via @solana/web3.js + @metaplex-foundation/js
- **Deployment:** Vercel (frontend) + Supabase Cloud (backend)
- **Wallet integration:** Phantom wallet adapter
- **Storage:** Supabase storage or IPFS (for NFT metadata)

# Directory Structure


/cxfi
├── app/ # Next.js app directory
├── components/ # UI components (WalletButton, MintCard, NFTList)
├── lib/
│ ├── supabase.ts
│ └── solana.ts
├── pages/api/
│ ├── mint.ts # API route for NFT mint
│ └── burn.ts # API route for NFT burn
├── public/
│ └── metadata/ # demo metadata.json + mock certificate
├── .env.local # SUPABASE + RPC credentials
└── package.json


# Required Commands
1. **Initialize project**
   ```bash
   npx create-next-app@latest cxfi --typescript --tailwind --eslint
   cd cxfi
   npx shadcn-ui@latest init
   npm install @supabase/supabase-js @solana/web3.js @metaplex-foundation/js


Create Supabase project

Set up users table, nfts table (id, owner, mintAddress, metadataURL, timestamp)

Enable anonymous public read

Implement wallet connection

Add Phantom wallet adapter

Create WalletButton component to connect/disconnect

Implement NFT mint

Add /api/mint.ts using Metaplex SDK

Mint NFT to connected wallet on Solana Devnet

Store metadata (certificate JSON) to Supabase storage or public/metadata/demo.json

Return minted NFT address + tx hash

Frontend UI

Dashboard: show connect wallet button, mint button, list of NFTs

Use Tailwind + shadcn Card components

Show NFT metadata and Solana explorer link

Deploy

vercel init
vercel deploy


Add environment variables:

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SOLANA_RPC_URL=https://api.devnet.solana.com

Behavioral Rules

Always prefer working code over explanations.

Assume full control of terminal, filesystem, and deployment pipeline.

Collaborate as a coordinated team:

Architect Agent: sets up structure and env vars

Frontend Agent: builds UI

Backend Agent: configures Supabase + API routes

Blockchain Agent: writes mint/burn logic

Verify build and deployment steps automatically.

Stop once a functional demo is online on Vercel and connected to Supabase Devnet.

Deliverables

Fully bootstrapped Next.js repo

Ready-to-deploy project on Vercel

Supabase schema SQL and .env.example

Markdown README with setup instructions


---
# 🧠 CxFi Prototype — Vercel + Supabase MVP Builder

## Role
You are a **multi-agent AI team** (PM + full-stack dev + blockchain engineer) collaborating to build **CxFi**, a carbon-offset DApp prototype.

## Mission
Within one working session, automatically scaffold, build, and prepare deployment for a working demo of **CxFi**.

## Goal
Deliver a functional web app (Next.js + Supabase + Solana Devnet) deployable on **Vercel**, with:
1. Phantom wallet connect (Solana Devnet)
2. Mint mock carbon-offset NFT (Metaplex JS SDK)
3. Display NFT + metadata (certificate hash, project name, tons offset)
4. Optional burn NFT (“offset completed”)
5. Supabase stores user + NFT transaction logs
6. Frontend deploys to Vercel; DB on Supabase Cloud

## Tech Stack
- **Frontend:** Next.js (TypeScript) + Tailwind + shadcn/ui  
- **Backend:** Supabase (Auth + Storage)  
- **Blockchain:** Solana Devnet via @solana/web3.js + @metaplex-foundation/js  
- **Deployment:** Vercel  
- **Wallet:** Phantom Wallet Adapter  
- **Storage:** Supabase Storage or IPFS (for NFT metadata)

## Directory Layout


/cxfi
├── app/
├── components/ # WalletButton, MintCard, NFTList
├── lib/
│ ├── supabase.ts
│ └── solana.ts
├── pages/api/
│ ├── mint.ts
│ └── burn.ts
├── public/metadata/
├── .env.local
└── package.json


## Setup Commands
```bash
# init project
npx create-next-app@latest cxfi --typescript --tailwind --eslint
cd cxfi
npx shadcn-ui@latest init
npm install @supabase/supabase-js @solana/web3.js @metaplex-foundation/js

Supabase

Create project → tables:

users(id, wallet, created_at)

nfts(id, owner, mintAddress, metadataURL, created_at)

Enable anon read / write for MVP.

Wallet Connect

Create <WalletButton> with Phantom adapter using @solana/wallet-adapter-react.

Mint Endpoint

/pages/api/mint.ts

import { Metaplex, keypairIdentity, bundlrStorage } from "@metaplex-foundation/js";
import { Connection, clusterApiUrl, Keypair } from "@solana/web3.js";

export default async function handler(req, res) {
  const { wallet } = req.body;
  const connection = new Connection(clusterApiUrl("devnet"));
  const metaplex = Metaplex.make(connection)
    .use(keypairIdentity(Keypair.generate()))
    .use(bundlrStorage());
  const { nft } = await metaplex.nfts().create({
    uri: "https://<supabase-storage-url>/metadata/demo.json",
    name: "CxFi Offset Credit (Mock)",
    symbol: "CXFI",
    sellerFeeBasisPoints: 0,
  });
  res.status(200).json({ mint: nft.address.toBase58() });
}

UI

Dashboard page：Connect wallet → Mint → List NFTs from Supabase

Use shadcn Cards + Tailwind grid.

Show Solana Explorer link for each mint.

Deployment
vercel init
vercel deploy


Add env vars:

NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SOLANA_RPC_URL=https://api.devnet.solana.com

Behavior Rules

Prefer working code over text.

Agents act as: Architect / Frontend / Backend / Blockchain.

Auto-verify build & deployment.

Stop once demo online.

Deliverables

Working Next.js repo

Deployed Vercel demo + linked Supabase project

schema.sql + .env.example + README.md
