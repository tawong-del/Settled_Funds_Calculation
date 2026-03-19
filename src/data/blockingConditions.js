import { TRANSFER_AMOUNT_THRESHOLD, CAD_BP_THRESHOLD } from '../utils/constants';

export const SOURCE_ACCOUNT_TYPES = {
  CASH:                  { id: 1,  label: 'Cash',                          registered: false, forex: false, fhsa: false, informalTrust: false, corporate: false },
  MARGIN:                { id: 2,  label: 'Margin',                        registered: false, forex: false, fhsa: false, informalTrust: false, corporate: false },
  INFORMAL_TRUST_MARGIN: { id: 3,  label: 'Informal Trust Margin',         registered: false, forex: false, fhsa: false, informalTrust: true,  corporate: false },
  CORPORATE_CASH:        { id: 4,  label: 'Corporate Cash',                registered: false, forex: false, fhsa: false, informalTrust: false, corporate: true  },
  CORPORATE_MARGIN:      { id: 5,  label: 'Corporate Margin',              registered: false, forex: false, fhsa: false, informalTrust: false, corporate: true  },
  CORPORATE_6:           { id: 6,  label: 'Corporate (Type 6)',             registered: false, forex: false, fhsa: false, informalTrust: false, corporate: true  },
  CORPORATE_7:           { id: 7,  label: 'Corporate (Type 7)',             registered: false, forex: false, fhsa: false, informalTrust: false, corporate: true  },
  CORPORATE_8:           { id: 8,  label: 'Corporate (Type 8)',             registered: false, forex: false, fhsa: false, informalTrust: false, corporate: true  },
  CORPORATE_11:          { id: 11, label: 'Corporate (Type 11)',            registered: false, forex: false, fhsa: false, informalTrust: false, corporate: true  },
  TFSA:                  { id: 20, label: 'TFSA',                          registered: true,  forex: false, fhsa: false, informalTrust: false, corporate: false },
  RRSP:                  { id: 21, label: 'RRSP',                          registered: true,  forex: false, fhsa: false, informalTrust: false, corporate: false },
  FHSA:                  { id: 22, label: 'FHSA',                          registered: true,  forex: false, fhsa: true,  informalTrust: false, corporate: false },
  FOREX:                 { id: 30, label: 'Forex (FX & CFD)',              registered: false, forex: true,  fhsa: false, informalTrust: false, corporate: false },
  QWP:                   { id: 40, label: 'Questwealth Portfolios (QWP)',  registered: false, forex: false, fhsa: false, informalTrust: false, corporate: false, qwp: true },
};

export const DEST_ACCOUNT_TYPES = {
  CASH:        { id: 1,  label: 'Cash',                          forex: false, resp: false, lif_rif: false, qwp: false },
  MARGIN:      { id: 2,  label: 'Margin',                        forex: false, resp: false, lif_rif: false, qwp: false },
  TFSA:        { id: 20, label: 'TFSA',                          forex: false, resp: false, lif_rif: false, qwp: false },
  RRSP:        { id: 21, label: 'RRSP',                          forex: false, resp: false, lif_rif: false, qwp: false },
  RESP:        { id: 23, label: 'RESP',                          forex: false, resp: true,  lif_rif: false, qwp: false },
  FAMILY_RESP: { id: 24, label: 'Family RESP',                   forex: false, resp: true,  lif_rif: false, qwp: false },
  LIF:         { id: 25, label: 'LIF',                           forex: false, resp: false, lif_rif: true,  qwp: false },
  RIF:         { id: 26, label: 'RIF / RRIF',                    forex: false, resp: false, lif_rif: true,  qwp: false },
  LIRA:        { id: 27, label: 'LIRA',                          forex: false, resp: false, lif_rif: true,  qwp: false },
  LOCKED_RRSP: { id: 28, label: 'Locked-in RRSP',                forex: false, resp: false, lif_rif: true,  qwp: false },
  FOREX:       { id: 30, label: 'Forex (FX & CFD)',              forex: true,  resp: false, lif_rif: false, qwp: false },
  QWP:         { id: 40, label: 'Questwealth Portfolios (QWP)',  forex: false, resp: false, lif_rif: false, qwp: true  },
};

export const BLOCKING_CONDITIONS = [
  {
    id: 'pending_tasks',
    category: 'Pre-Existing Account Blocks',
    label: 'Account has pending pre-approval requirement or active transfer/withdrawal tasks',
    engineerNote: 'Check account.hasPendingPreApproval || account.hasActiveTransferTasks',
    evaluate: (ctx) => ctx.hasPendingTasks,
  },
  {
    id: 'agent_initiated',
    category: 'Transfer Context',
    label: 'Transfer was initiated by an agent (not MyQuestrade self-service)',
    engineerNote: 'transfer.channel !== "SELF_SERVICE"',
    evaluate: (ctx) => ctx.agentInitiated,
  },
  {
    id: 'exceeds_50k',
    category: 'Transfer Context',
    label: `Transfer amount exceeds $${TRANSFER_AMOUNT_THRESHOLD.toLocaleString()}`,
    engineerNote: `transfer.amount > ${TRANSFER_AMOUNT_THRESHOLD}`,
    evaluate: (ctx) => ctx.transferAmount > TRANSFER_AMOUNT_THRESHOLD,
  },
  {
    id: 'zero_negative_balance',
    category: 'Balance Checks',
    label: 'Account cash balance is zero or negative, or buying power is zero or negative',
    engineerNote: 'account.cashBalance <= 0 || account.buyingPower <= 0',
    evaluate: (ctx) => ctx.cashBalance <= 0 || ctx.buyingPower <= 0,
  },
  {
    id: 'cad_bp_below_250',
    category: 'Balance Checks',
    label: `Combined CAD buying power is below $${CAD_BP_THRESHOLD}`,
    engineerNote: `account.combinedCadBuyingPower < ${CAD_BP_THRESHOLD} (FX-converted to CAD)`,
    evaluate: (ctx) => ctx.combinedCadBp < CAD_BP_THRESHOLD,
  },
  {
    id: 'single_currency_insufficient',
    category: 'Balance Checks',
    label: 'Single currency does not have sufficient funds to cover the transfer amount',
    engineerNote: 'transfer.amount > account.singleCurrencyAvailable (available settled funds in the transfer currency)',
    evaluate: (ctx) => ctx.transferAmount > 0 && ctx.transferAmount > ctx.singleCurrencyAvailable,
  },
  {
    id: 'source_registered',
    category: 'Source Account Restrictions',
    label: 'Source account is a registered account (not Cash or Margin)',
    engineerNote: 'sourceAccount.type NOT IN (Cash, Margin)',
    evaluate: (ctx) => ctx.sourceAccount?.registered === true,
  },
  {
    id: 'source_forex',
    category: 'Source Account Restrictions',
    label: 'Source account is a Forex (FX & CFD or FX Delivery) account',
    engineerNote: 'sourceAccount.isForex === true',
    evaluate: (ctx) => ctx.sourceAccount?.forex === true,
  },
  {
    id: 'source_fhsa',
    category: 'Source Account Restrictions',
    label: 'Source account is a First Home Savings Account (FHSA)',
    engineerNote: 'sourceAccount.type === "FHSA"',
    evaluate: (ctx) => ctx.sourceAccount?.fhsa === true,
  },
  {
    id: 'source_informal_trust',
    category: 'Source Account Restrictions',
    label: 'Source account is an Informal Trust Margin account (AccountTypeId = 3)',
    engineerNote: 'sourceAccount.accountTypeId === 3',
    evaluate: (ctx) => ctx.sourceAccount?.informalTrust === true,
  },
  {
    id: 'source_corporate',
    category: 'Source Account Restrictions',
    label: 'Source account is a corporate Cash or Margin account (AccountTypeId: 4, 5, 6, 7, 8, or 11)',
    engineerNote: 'sourceAccount.accountTypeId IN (4, 5, 6, 7, 8, 11)',
    evaluate: (ctx) => ctx.sourceAccount?.corporate === true,
  },
  {
    id: 'dest_forex',
    category: 'Destination Account Restrictions',
    label: 'Destination account is a Forex (FX & CFD or FX Delivery) account',
    engineerNote: 'destAccount.isForex === true',
    evaluate: (ctx) => ctx.destAccount?.forex === true,
  },
  {
    id: 'dest_resp',
    category: 'Destination Account Restrictions',
    label: 'Destination account is RESP or Family RESP',
    engineerNote: 'destAccount.type IN ("RESP", "FAMILY_RESP")',
    evaluate: (ctx) => ctx.destAccount?.resp === true,
  },
  {
    id: 'cross_user',
    category: 'Destination Account Restrictions',
    label: 'Destination account belongs to a different user than the source account',
    engineerNote: 'sourceAccount.userId !== destAccount.userId',
    evaluate: (ctx) => ctx.crossUser,
  },
  {
    id: 'dest_lif_rif',
    category: 'Destination Account Restrictions',
    label: 'Destination account is LIF, RIF, RRIF, LIRA, or Locked-in RRSP',
    engineerNote: 'destAccount.type IN ("LIF", "RIF", "RRIF", "LIRA", "LOCKED_RRSP")',
    evaluate: (ctx) => ctx.destAccount?.lif_rif === true,
  },
  {
    id: 'qwp_either',
    category: 'Cross-Account Restrictions',
    label: 'Either source or destination account is a Questwealth Portfolios (QWP) account',
    engineerNote: 'sourceAccount.isQWP || destAccount.isQWP',
    evaluate: (ctx) => ctx.sourceAccount?.qwp === true || ctx.destAccount?.qwp === true,
  },
];

export function evaluateConditions(context) {
  return BLOCKING_CONDITIONS.map((condition) => ({
    ...condition,
    blocked: condition.evaluate(context),
  }));
}
