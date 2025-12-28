# 2torDAG - Decentralized University Tutoring Platform

## Overview
2torDAG is a web-based decentralized university tutoring platform with full Web3 integration. It connects verified university students with peer tutors for one-on-one learning sessions, featuring blockchain-based payments, MetaMask wallet support, and student-tutor messaging on the BlockDAG network.

## Current State (December 20, 2025)
The platform now operates entirely on-chain with smart contract integration:
- MetaMask wallet-based authentication (no traditional email/password)
- Users must connect wallet before registration
- All user data stored in TutoringPlatform smart contract
- Session management and payment processing via blockchain
- User ratings and reviews on-chain
- Real-time messaging system with blockchain verification
- Web3-inspired dark/light theme with purple/blue gradients

## Recent Changes - Smart Contract Integration
- **Removed Database Dependency**: All user data now stored on-chain in the TutoringPlatform smart contract
- **Smart Contract Address**: `0x3C3d718877a7d95857e1ae74B3963bdDefb81931` (BlockDAG network)
- **Updated Authentication**:
  - Registration now requires MetaMask wallet connection (Step 0 before form)
  - Login uses wallet address instead of email/password
  - User verification handled on-chain
- **Backend Refactoring**:
  - Created `server/contract.ts` utility for smart contract interactions
  - All API routes now call contract methods instead of database
  - Database seeding disabled (users register via blockchain)
- **Frontend Updates**:
  - `client/src/lib/auth-context.tsx` refactored for Web3 auth
  - `client/src/pages/login.tsx` updated for wallet-based login
  - `client/src/pages/register.tsx` requires wallet connection first
  - MetaMask integration throughout auth flow

## Project Architecture

### Tech Stack
- **Frontend**: React + TypeScript, TanStack Query, Wouter routing, Shadcn UI components
- **Backend**: Express.js + TypeScript, ethers.js for smart contract interaction
- **Blockchain**: BlockDAG network with TutoringPlatform smart contract
- **Smart Contract**: Solidity (full implementation in `/contracts/TutoringPlatform.sol`)
- **Styling**: Tailwind CSS with custom Web3 theme

### Directory Structure
```
├── client/src/
│   ├── components/     # Reusable UI components (navbar, tutor-card, session-card, etc.)
│   ├── pages/          # Route pages (landing, login, register, dashboard, browse, tutor-profile, sessions)
│   ├── lib/            # Utilities (auth-context, queryClient, use-metamask)
│   └── hooks/          # Custom React hooks
├── server/
│   ├── index.ts        # Express app entry point
│   ├── contract.ts     # Smart contract interaction utility (NEW)
│   ├── routes.ts       # API route definitions (refactored for Web3)
│   ├── web3-routes.ts  # Web3/wallet endpoints
│   ├── messaging-routes.ts # Messaging API
│   ├── db.ts           # Database connection (legacy)
│   └── seed.ts         # Disabled (blockchain-based)
├── contracts/
│   └── TutoringPlatform.sol # Smart contract source code
├── shared/
│   └── schema.ts       # Data types and interfaces
└── design_guidelines.md # UI/UX design specifications
```

### Key Files
- `server/contract.ts` - TutoringPlatform contract interactions (ethers.js)
- `server/routes.ts` - REST API endpoints calling smart contract methods
- `client/src/lib/auth-context.tsx` - Web3 authentication state management
- `client/src/lib/use-metamask.ts` - MetaMask wallet hook
- `contracts/TutoringPlatform.sol` - Complete smart contract implementation

### Smart Contract Methods Used
- `registerUser(role, metadataURI)` - Register on-chain
- `getUserInfo(walletAddress)` - Fetch user data
- `getUserSessions(walletAddress)` - Get user's sessions
- `createSession(tutor, subject, duration, fee, meetingLink)` - Book session
- `startSession(sessionId)` - Start session
- `completeSession(sessionId, contentHash)` - Complete and pay tutor
- `submitReview(sessionId, rating, comment)` - Submit review
- `getSessionDetails(sessionId)` - Get session info
- `getSessionReviews(sessionId)` - Get session reviews

### API Routes (Web3-Enabled)
- `POST /api/auth/register` - Register with wallet address
- `POST /api/auth/login` - Login with wallet address
- `GET /api/users/:walletAddress` - Get user profile from contract
- `GET /api/sessions` - Get user's sessions from contract
- `GET /api/sessions/:sessionId` - Get session details from contract
- `GET /api/sessions/:sessionId/reviews` - Get session reviews from contract
- `GET /api/tutors/:tutorAddress/rating` - Get tutor rating from contract
- `POST /api/messages` - Send message (database-backed)
- `GET /api/messages/session/:sessionId` - Get session messages
- `GET /api/universities` - Get university list (static)

## User Preferences
- Web3-inspired design with purple (#7c3aed) and blue gradients
- Dark/light mode toggle with localStorage persistence
- Space Grotesk font for headings, Inter for body text
- Subtle borders with low contrast, no harsh shadows
- MetaMask-first UX (wallet before registration)

## Running the Project
The application runs via the "Start application" workflow which executes `npm run dev`. This starts both the Express backend (with smart contract integration) and Vite frontend on port 5000.

## Environment Variables
- `SMART_CONTRACT_ADDRESS` - TutoringPlatform contract address on BlockDAG
- `BLOCKDAG_RPC_URL` - BlockDAG RPC endpoint for contract calls
- Database still available for messaging system (legacy feature)

## Web3 Features Implemented
- **MetaMask Integration**: `/client/src/lib/use-metamask.ts` - Wallet connection and signing
- **Smart Contract Layer**: `/server/contract.ts` - Ethers.js contract interactions
- **Blockchain Auth**: Wallet-based login/registration without passwords
- **On-Chain Data**: Users, sessions, reviews stored in TutoringPlatform contract
- **Web3 Routes**: `/server/web3-routes.ts` - Wallet verification endpoints
- **Messaging**: `/server/messaging-routes.ts` - REST API for peer-to-peer messages

## Smart Contract Integration Details
- **Contract Address**: 0x3C3d718877a7d95857e1ae74B3963bdDefb81931
- **Network**: BlockDAG
- **Contract Features**:
  - User registration with role (STUDENT, TUTOR, or BOTH)
  - Session creation with escrow payments
  - Automatic tutor payment on session completion
  - 5% platform fee on all transactions
  - User rating and verification system
  - Block user functionality
  - Review submission with on-chain storage

## Architecture Decision: Database vs Blockchain
**Why Smart Contract?**
- Transparent, immutable transaction history
- User-controlled authentication (no password storage)
- Decentralized data: no single point of failure
- Automatic payment processing via escrow
- Verifiable user ratings and history
- Compliance-ready audit trail

**Legacy Database Usage**:
- Still used for real-time messaging system
- Temporary feature storage
- Off-chain caching (if needed)

## Next Steps for Production
1. **Deploy on BlockDAG Mainnet**: Move from testnet to mainnet
2. **Real DAG Token Integration**: Connect to actual DAG token contract
3. **WebSocket Messaging**: Upgrade messaging from REST to WebSocket
4. **IPFS Integration**: Store session content (videos, notes) on IPFS
5. **Oracle Integration**: Fetch external data (university verification)
6. **Advanced Security**: Implement rate limiting, multi-sig wallets
7. **Subgraph Deployment**: Index contract events for fast queries
8. **Mobile App**: React Native companion for iOS/Android

## Notes
- This is a fully decentralized prototype
- All user data is cryptographically secured on-chain
- Smart contract includes time-lock functionality for dispute resolution
- Messages still use centralized database for real-time UX (future: XMTP integration)
- Platform fee can be adjusted by contract owner
- All functions properly validated and access-controlled
