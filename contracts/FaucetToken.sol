// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract FaucetToken is ERC20, Ownable {
    // ─── Constants ────────────────────────────────────────────────────────────
    uint256 public constant MAX_SUPPLY = 10_000_000 * 10 ** 18;

    /// @notice Tokens given per faucet request (100 tokens).
    uint256 public constant REQUEST_AMOUNT = 100 * 10 ** 18;

    /// @notice Cooldown period between faucet requests (24 hours).
    uint256 public constant COOLDOWN = 24 hours;

    // ─── State ────────────────────────────────────────────────────────────────
    /// @dev Maps an address to the timestamp of its last faucet request.
    mapping(address => uint256) private _lastRequestTime;

    // ─── Events ───────────────────────────────────────────────────────────────
    event TokensRequested(address indexed requester, uint256 amount, uint256 timestamp);
    event TokensMinted(address indexed to, uint256 amount);

    // ─── Errors ───────────────────────────────────────────────────────────────
    error CooldownNotExpired(uint256 nextRequestTime);
    error ExceedsMaxSupply(uint256 requested, uint256 available);
    error ZeroAmount();
    error ZeroAddress();

    // ─── Constructor ──────────────────────────────────────────────────────────
    constructor() ERC20("FaucetToken", "FCT") Ownable(msg.sender) {
        // Mint initial supply of 1,000,000 to deployer
        _mint(msg.sender, 1_000_000 * 10 ** 18);
    }

    // ─── Public Functions ─────────────────────────────────────────────────────
    function requestToken() external {
        address requester = msg.sender;
        uint256 lastRequest = _lastRequestTime[requester];

        if (lastRequest != 0 && block.timestamp < lastRequest + COOLDOWN) {
            revert CooldownNotExpired(lastRequest + COOLDOWN);
        }

        uint256 available = MAX_SUPPLY - totalSupply();
        if (REQUEST_AMOUNT > available) {
            revert ExceedsMaxSupply(REQUEST_AMOUNT, available);
        }

        _lastRequestTime[requester] = block.timestamp;
        _mint(requester, REQUEST_AMOUNT);

        emit TokensRequested(requester, REQUEST_AMOUNT, block.timestamp);
    }

    function mint(address to, uint256 amount) external onlyOwner {
        if (to == address(0)) revert ZeroAddress();
        if (amount == 0) revert ZeroAmount();

        uint256 available = MAX_SUPPLY - totalSupply();
        if (amount > available) {
            revert ExceedsMaxSupply(amount, available);
        }

        _mint(to, amount);
        emit TokensMinted(to, amount);
    }

    // ─── View Functions ───────────────────────────────────────────────────────
    function nextRequestTime(address account) external view returns (uint256) {
        uint256 last = _lastRequestTime[account];
        if (last == 0) return 0;
        uint256 next = last + COOLDOWN;
        return block.timestamp >= next ? 0 : next;
    }

    function remainingSupply() external view returns (uint256) {
        return MAX_SUPPLY - totalSupply();
    }

    function cooldownRemaining(address account) external view returns (uint256) {
        uint256 last = _lastRequestTime[account];
        if (last == 0) return 0;
        uint256 next = last + COOLDOWN;
        if (block.timestamp >= next) return 0;
        return next - block.timestamp;
    }
}
