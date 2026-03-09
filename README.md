# Biting-System (BidMaster)

This is a comprehensive online real-time Bidding System consisting of a Java Spring Boot backend and a React frontend.

## Business Logic
The Biting-System is designed to facilitate real-time online auctions, connecting hosts (auction creators) with participants (bidders) in a seamless, interactive environment.

### Key Features & Workflow:
1. **User Authentication & Roles:**
   - Users can register and log in to the system.
   - Roles include Hosts (creators of the auction) and Participants (bidders).

2. **Auction Management:**
   - Hosts can create and configure auction rooms, defining starting prices, identifying item categories, and setting the duration of the auction.
   - Auctions are categorized into "Live", "Upcoming", and "Ended" for easy filtering.

3. **Real-time Bidding (WebSockets):**
   - Participants can join live auction rooms and place bids in real-time. 
   - WebSocket connections ensure that all connected participants in a room see the latest highest bid immediately, without needing to refresh the page.

4. **Outbid & Notifications:**
   - When a user's highest bid is surpassed, they are instantly notified via real-time WebSocket updates.

5. **Auction Resolution:**
   - Once the auction duration expires, the highest bidder is automatically declared the winner. 
   - The system processes the final transaction and updates the status of the auction to "Ended".

6. **Dashboard & Analytics:**
   - The User Dashboard allows participants to see suggested auctions, filter auctions by status (Live, Upcoming, Ended), and manage their profile.
   - The Host Dashboard provides analytics and management tools for the auctions created by the host.

## Tech Stack
- **Backend:** Java, Spring Boot, Spring Data JPA, WebSockets (for real-time capabilities).
- **Frontend:** React.js, Node.js (for toolchain), WebSocket hooks.

  AI USED - Claude ai,antigravity,Chatgpt
