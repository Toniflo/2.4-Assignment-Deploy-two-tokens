// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC721/extensions/ERC721URIStorage.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/// @title SkillBadge - Non-transferable (soulbound) ERC-721 badge with IPFS metadata URI
contract SkillBadge is ERC721URIStorage, Ownable {
    uint256 private _nextTokenId;

    event BadgeAwarded(address indexed recipient, uint256 indexed tokenId, string tokenURI);

    error NonTransferable();

    constructor(address initialOwner)
        ERC721("Skill Badge", "BADGE")
        Ownable(initialOwner)
    {}

    function awardBadge(address to, string calldata metadataURI)
        external
        onlyOwner
        returns (uint256)
    {
        uint256 tokenId = _nextTokenId++;
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, metadataURI);
        emit BadgeAwarded(to, tokenId, metadataURI);
        return tokenId;
    }

    /// @dev Blocks all transfers between non-zero addresses so badges remain soulbound.
    function _update(address to, uint256 tokenId, address auth)
        internal
        override
        returns (address)
    {
        address from = _ownerOf(tokenId);
        if (from != address(0) && to != address(0)) {
            revert NonTransferable();
        }
        return super._update(to, tokenId, auth);
    }
}
