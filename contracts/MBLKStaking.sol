// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";

/**
 * @title MBLKStaking
 * @notice Supports staking of MBLK token and a separate LP token with two lock periods (30/90 days).
 *         Rewards accrue linearly based on configurable APRs per lock period.
 */
contract MBLKStaking is ReentrancyGuard {
    using SafeERC20 for IERC20;

    enum PoolType {
        Single,
        LP
    }

    enum LockPeriod {
        Days30,
        Days90
    }

    struct StakeInfo {
        uint256 amount;
        uint256 startTime;
        uint256 lastClaimTime;
        uint256 lockEndTime;
        PoolType pool;
        LockPeriod lockPeriod;
    }

    IERC20 public immutable mblkToken;
    IERC20 public immutable lpToken;
    address public owner;

    // APRs are expressed in basis points (e.g., 1000 = 10% APR)
    uint256 public apr30DaysBps; // applied to 30-day lock
    uint256 public apr90DaysBps; // applied to 90-day lock

    // user => pool => stake
    mapping(address => mapping(PoolType => StakeInfo)) public stakes;

    // Events
    event Staked(address indexed user, PoolType indexed pool, uint256 amount, LockPeriod lockPeriod);
    event Withdrawn(address indexed user, PoolType indexed pool, uint256 amount);
    event RewardClaimed(address indexed user, PoolType indexed pool, uint256 rewardAmount);

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    constructor(
        address _mblkToken,
        address _lpToken,
        uint256 _apr30DaysBps,
        uint256 _apr90DaysBps
    ) {
        require(_mblkToken != address(0) && _lpToken != address(0), "Zero address");
        mblkToken = IERC20(_mblkToken);
        lpToken = IERC20(_lpToken);
        apr30DaysBps = _apr30DaysBps;
        apr90DaysBps = _apr90DaysBps;
        owner = msg.sender;
    }

    function setAprs(uint256 _apr30DaysBps, uint256 _apr90DaysBps) external onlyOwner {
        apr30DaysBps = _apr30DaysBps;
        apr90DaysBps = _apr90DaysBps;
    }

    function getAprBps(LockPeriod lock) public view returns (uint256) {
        return lock == LockPeriod.Days30 ? apr30DaysBps : apr90DaysBps;
    }

    function stake(uint256 amount, PoolType pool, LockPeriod lock) external nonReentrant {
        require(amount > 0, "Amount=0");

        StakeInfo storage s = stakes[msg.sender][pool];
        require(s.amount == 0, "Existing stake");

        uint256 lockDuration = lock == LockPeriod.Days30 ? 30 days : 90 days;
        uint256 nowTs = block.timestamp;

        s.amount = amount;
        s.startTime = nowTs;
        s.lastClaimTime = nowTs;
        s.lockEndTime = nowTs + lockDuration;
        s.pool = pool;
        s.lockPeriod = lock;

        if (pool == PoolType.Single) {
            mblkToken.safeTransferFrom(msg.sender, address(this), amount);
        } else {
            lpToken.safeTransferFrom(msg.sender, address(this), amount);
        }

        emit Staked(msg.sender, pool, amount, lock);
    }

    function pendingRewards(address user, PoolType pool) public view returns (uint256) {
        StakeInfo storage s = stakes[user][pool];
        if (s.amount == 0) return 0;
        uint256 aprBps = getAprBps(s.lockPeriod);

        uint256 elapsed = block.timestamp - s.lastClaimTime;
        // reward = amount * APR% * elapsed / 365 days
        // APR in bps => APR% = aprBps / 10000
        uint256 reward = (s.amount * aprBps * elapsed) / 10000 / 365 days;
        return reward;
    }

    function claimRewards(PoolType pool) public nonReentrant {
        StakeInfo storage s = stakes[msg.sender][pool];
        require(s.amount > 0, "No stake");
        uint256 reward = pendingRewards(msg.sender, pool);
        require(reward > 0, "No rewards");
        s.lastClaimTime = block.timestamp;

        // Rewards are paid in MBLK token
        mblkToken.safeTransfer(msg.sender, reward);
        emit RewardClaimed(msg.sender, pool, reward);
    }

    function withdraw(PoolType pool) external nonReentrant {
        StakeInfo storage s = stakes[msg.sender][pool];
        require(s.amount > 0, "No stake");
        require(block.timestamp >= s.lockEndTime, "Locked");

        // auto-claim rewards
        uint256 reward = pendingRewards(msg.sender, pool);
        if (reward > 0) {
            s.lastClaimTime = block.timestamp;
            mblkToken.safeTransfer(msg.sender, reward);
            emit RewardClaimed(msg.sender, pool, reward);
        }

        uint256 amount = s.amount;
        s.amount = 0;

        if (s.pool == PoolType.Single) {
            mblkToken.safeTransfer(msg.sender, amount);
        } else {
            lpToken.safeTransfer(msg.sender, amount);
        }

        emit Withdrawn(msg.sender, pool, amount);
    }

    function emergencyWithdraw(PoolType pool) external nonReentrant {
        // Allows withdrawing staked principal before lock end WITHOUT rewards.
        StakeInfo storage s = stakes[msg.sender][pool];
        require(s.amount > 0, "No stake");
        uint256 amount = s.amount;
        s.amount = 0;
        if (s.pool == PoolType.Single) {
            mblkToken.safeTransfer(msg.sender, amount);
        } else {
            lpToken.safeTransfer(msg.sender, amount);
        }
        // Rewards forfeited
        emit Withdrawn(msg.sender, pool, amount);
    }

    function recoverERC20(address token, uint256 amount) external onlyOwner {
        IERC20(token).safeTransfer(owner, amount);
    }
}


