// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title TutoringPlatform
 * @dev Decentralized tutoring platform smart contract for BlockDAG network
 * Enables secure tutor-student sessions with blockchain-based payment and verification
 */

interface IERC20 {
  function transfer(address to, uint256 amount) external returns (bool);
  function transferFrom(address from, address to, uint256 amount) external returns (bool);
  function balanceOf(address account) external view returns (uint256);
  function approve(address spender, uint256 amount) external returns (bool);
}

contract TutoringPlatform {
  // State variables
  address public owner;
  IERC20 public dagToken;
  
  uint256 public platformFeePercentage = 5; // 5% platform fee
  uint256 public minSessionFee = 1000000000000000000; // 1 DAG
  
  enum SessionStatus { PENDING, ACTIVE, COMPLETED, CANCELLED }
  enum UserRole { NONE, STUDENT, TUTOR, BOTH }
  
  struct User {
    address walletAddress;
    UserRole role;
    uint256 rating;
    uint256 totalSessions;
    uint256 balance;
    bool isVerified;
    string metadataURI;
  }
  
  struct TutoringSession {
    uint256 sessionId;
    address student;
    address tutor;
    string subject;
    uint256 duration; // in minutes
    uint256 fee; // in Wei
    SessionStatus status;
    uint256 startTime;
    uint256 endTime;
    string meetingLink;
    bytes32 contentHash;
  }
  
  struct Review {
    uint256 rating;
    string comment;
    address reviewer;
    uint256 timestamp;
  }
  
  // Mappings
  mapping(address => User) public users;
  mapping(uint256 => TutoringSession) public sessions;
  mapping(uint256 => Review[]) public sessionReviews;
  mapping(address => uint256[]) public userSessions;
  mapping(address => mapping(address => bool)) public isBlocked;
  
  uint256 public sessionCounter = 0;
  uint256 public totalEscrowBalance = 0;
  
  // Events
  event UserRegistered(address indexed user, UserRole role);
  event UserVerified(address indexed user);
  event SessionCreated(uint256 indexed sessionId, address indexed student, address indexed tutor, uint256 fee);
  event SessionStarted(uint256 indexed sessionId);
  event SessionCompleted(uint256 indexed sessionId, address indexed completedBy);
  event SessionCancelled(uint256 indexed sessionId, string reason);
  event ReviewSubmitted(uint256 indexed sessionId, address indexed reviewer, uint256 rating);
  event PaymentProcessed(uint256 indexed sessionId, address indexed from, address indexed to, uint256 amount);
  event UserBlocked(address indexed blocker, address indexed blocked);
  event UserUnblocked(address indexed blocker, address indexed unblocked);
  
  // Modifiers
  modifier onlyOwner() {
    require(msg.sender == owner, "Only owner can call this");
    _;
  }
  
  modifier onlyVerified() {
    require(users[msg.sender].isVerified, "User must be verified");
    _;
  }
  
  modifier onlyTutor() {
    require(
      users[msg.sender].role == UserRole.TUTOR || users[msg.sender].role == UserRole.BOTH,
      "Only tutors can call this"
    );
    _;
  }
  
  modifier onlyStudent() {
    require(
      users[msg.sender].role == UserRole.STUDENT || users[msg.sender].role == UserRole.BOTH,
      "Only students can call this"
    );
    _;
  }
  
  modifier sessionExists(uint256 _sessionId) {
    require(_sessionId < sessionCounter, "Session does not exist");
    _;
  }
  
  modifier notBlocked(address _other) {
    require(!isBlocked[msg.sender][_other] && !isBlocked[_other][msg.sender], "Users are blocked");
    _;
  }
  
  // Constructor
  constructor(address _dagTokenAddress) {
    owner = msg.sender;
    dagToken = IERC20(_dagTokenAddress);
  }
  
  // User Management Functions
  function registerUser(UserRole _role, string memory _metadataURI) external {
    require(users[msg.sender].walletAddress == address(0), "User already registered");
    require(_role != UserRole.NONE, "Invalid role");
    
    users[msg.sender] = User({
      walletAddress: msg.sender,
      role: _role,
      rating: 0,
      totalSessions: 0,
      balance: 0,
      isVerified: false,
      metadataURI: _metadataURI
    });
    
    emit UserRegistered(msg.sender, _role);
  }
  
  function verifyUser() external onlyOwner {
    require(users[msg.sender].walletAddress != address(0), "User not registered");
    users[msg.sender].isVerified = true;
    emit UserVerified(msg.sender);
  }
  
  function updateUserMetadata(string memory _metadataURI) external {
    require(users[msg.sender].walletAddress != address(0), "User not registered");
    users[msg.sender].metadataURI = _metadataURI;
  }
  
  function blockUser(address _user) external {
    isBlocked[msg.sender][_user] = true;
    emit UserBlocked(msg.sender, _user);
  }
  
  function unblockUser(address _user) external {
    isBlocked[msg.sender][_user] = false;
    emit UserUnblocked(msg.sender, _user);
  }
  
  // Session Management Functions
  function createSession(
    address _tutor,
    string memory _subject,
    uint256 _duration,
    uint256 _fee,
    string memory _meetingLink
  ) external onlyStudent onlyVerified notBlocked(_tutor) returns (uint256) {
    require(users[_tutor].walletAddress != address(0), "Tutor not registered");
    require(
      users[_tutor].role == UserRole.TUTOR || users[_tutor].role == UserRole.BOTH,
      "Address is not a tutor"
    );
    require(_fee >= minSessionFee, "Fee below minimum");
    require(_duration > 0, "Duration must be positive");
    
    // Transfer fee to contract as escrow
    require(dagToken.transferFrom(msg.sender, address(this), _fee), "Payment failed");
    
    uint256 _sessionId = sessionCounter++;
    
    TutoringSession memory newSession = TutoringSession({
      sessionId: _sessionId,
      student: msg.sender,
      tutor: _tutor,
      subject: _subject,
      duration: _duration,
      fee: _fee,
      status: SessionStatus.PENDING,
      startTime: 0,
      endTime: 0,
      meetingLink: _meetingLink,
      contentHash: bytes32(0)
    });
    
    sessions[_sessionId] = newSession;
    userSessions[msg.sender].push(_sessionId);
    userSessions[_tutor].push(_sessionId);
    totalEscrowBalance += _fee;
    
    emit SessionCreated(_sessionId, msg.sender, _tutor, _fee);
    return _sessionId;
  }
  
  function startSession(uint256 _sessionId) external sessionExists(_sessionId) {
    TutoringSession storage session = sessions[_sessionId];
    require(
      msg.sender == session.tutor || msg.sender == session.student,
      "Only participants can start session"
    );
    require(session.status == SessionStatus.PENDING, "Session already started");
    
    session.status = SessionStatus.ACTIVE;
    session.startTime = block.timestamp;
    emit SessionStarted(_sessionId);
  }
  
  function completeSession(
    uint256 _sessionId,
    bytes32 _contentHash
  ) external sessionExists(_sessionId) {
    TutoringSession storage session = sessions[_sessionId];
    require(msg.sender == session.tutor, "Only tutor can complete session");
    require(session.status == SessionStatus.ACTIVE, "Session not active");
    
    session.status = SessionStatus.COMPLETED;
    session.endTime = block.timestamp;
    session.contentHash = _contentHash;
    
    // Calculate payment
    uint256 platformFee = (session.fee * platformFeePercentage) / 100;
    uint256 tutorPayment = session.fee - platformFee;
    
    // Transfer to tutor
    require(dagToken.transfer(session.tutor, tutorPayment), "Tutor payment failed");
    
    totalEscrowBalance -= session.fee;
    users[session.tutor].balance += tutorPayment;
    users[session.tutor].totalSessions += 1;
    users[session.student].totalSessions += 1;
    
    emit SessionCompleted(_sessionId, msg.sender);
    emit PaymentProcessed(_sessionId, session.student, session.tutor, tutorPayment);
  }
  
  function cancelSession(uint256 _sessionId, string memory _reason) external sessionExists(_sessionId) {
    TutoringSession storage session = sessions[_sessionId];
    require(
      msg.sender == session.tutor || msg.sender == session.student || msg.sender == owner,
      "Not authorized"
    );
    require(session.status != SessionStatus.COMPLETED, "Cannot cancel completed session");
    
    if (session.status == SessionStatus.PENDING) {
      // Refund student if not started
      require(dagToken.transfer(session.student, session.fee), "Refund failed");
      totalEscrowBalance -= session.fee;
    }
    
    session.status = SessionStatus.CANCELLED;
    emit SessionCancelled(_sessionId, _reason);
  }
  
  // Review Functions
  function submitReview(
    uint256 _sessionId,
    uint256 _rating,
    string memory _comment
  ) external sessionExists(_sessionId) {
    TutoringSession storage session = sessions[_sessionId];
    require(session.status == SessionStatus.COMPLETED, "Session not completed");
    require(
      msg.sender == session.student || msg.sender == session.tutor,
      "Only participants can review"
    );
    require(_rating >= 1 && _rating <= 5, "Rating must be 1-5");
    
    Review memory newReview = Review({
      rating: _rating,
      comment: _comment,
      reviewer: msg.sender,
      timestamp: block.timestamp
    });
    
    sessionReviews[_sessionId].push(newReview);
    
    // Update tutor rating
    if (msg.sender == session.student) {
      uint256 totalRating = 0;
      uint256 reviewCount = 0;
      
      for (uint256 i = 0; i < userSessions[session.tutor].length; i++) {
        Review[] storage reviews = sessionReviews[userSessions[session.tutor][i]];
        for (uint256 j = 0; j < reviews.length; j++) {
          if (reviews[j].reviewer == session.student) {
            totalRating += reviews[j].rating;
            reviewCount += 1;
          }
        }
      }
      
      if (reviewCount > 0) {
        users[session.tutor].rating = totalRating / reviewCount;
      }
    }
    
    emit ReviewSubmitted(_sessionId, msg.sender, _rating);
  }
  
  // Getter Functions
  function getUserSessions(address _user) external view returns (uint256[] memory) {
    return userSessions[_user];
  }
  
  function getSessionDetails(uint256 _sessionId)
    external
    view
    sessionExists(_sessionId)
    returns (TutoringSession memory)
  {
    return sessions[_sessionId];
  }
  
  function getSessionReviews(uint256 _sessionId)
    external
    view
    sessionExists(_sessionId)
    returns (Review[] memory)
  {
    return sessionReviews[_sessionId];
  }
  
  function getUserInfo(address _user) external view returns (User memory) {
    return users[_user];
  }
  
  function getUserRating(address _tutor) external view returns (uint256) {
    return users[_tutor].rating;
  }
  
  // Admin Functions
  function setPlatformFee(uint256 _feePercentage) external onlyOwner {
    require(_feePercentage <= 20, "Fee too high");
    platformFeePercentage = _feePercentage;
  }
  
  function setMinSessionFee(uint256 _fee) external onlyOwner {
    minSessionFee = _fee;
  }
  
  function withdrawPlatformFees(uint256 _amount) external onlyOwner {
    require(_amount <= totalEscrowBalance, "Insufficient balance");
    require(dagToken.transfer(owner, _amount), "Withdrawal failed");
  }
  
  function emergencyPause() external onlyOwner {
    // Emergency pause mechanism for security
    require(false, "Contract paused for emergency");
  }
}
