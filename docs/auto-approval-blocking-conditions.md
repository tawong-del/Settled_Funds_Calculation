# Auto-Approval Blocking Conditions

Conditions that prevent an internal fund transfer from being auto-approved. If **any** of these are true, the transfer requires manual approval.

## Pre-Existing Account Blocks

- Account has a pending pre-approval requirement **or** has active Transfer Funds / Transfer Positions / Withdrawal tasks

## Transfer Context

- Transfer was initiated by an agent (not via MyQuestrade self-service)
- Transfer amount exceeds $50,000

## Balance Checks

- Account cash balance is zero or negative, or buying power is zero or negative
- Combined CAD buying power is below $250
- Single currency does not have sufficient funds to cover the transfer amount (transfer amount exceeds available settled funds in the transfer currency)

## Source Account Restrictions

- Source account is a registered account (not Cash or Margin)
- Source account is a Forex (FX & CFD or FX Delivery) account
- Source account is a First Home Savings Account (FHSA)
- Source account is an Informal Trust Margin account (AccountTypeId = 3)
- Source account is a corporate Cash or Margin account (AccountTypeId: 4, 5, 6, 7, 8, or 11)

## Destination Account Restrictions

- Destination account is a Forex (FX & CFD or FX Delivery) account
- Destination account is RESP or Family RESP
- Destination account belongs to a different user than the source account
- Destination account is LIF, RIF, RRIF, LIRA, or Locked-in RRSP

## Cross-Account Restrictions

- Either source or destination account is a Questwealth Portfolios (QWP) account
