import { useState, useCallback, useMemo } from 'react';
import { SCENARIO_INTRADAY_SELL_AMOUNT } from '../utils/constants';

export default function useSettledFundsEngine(startingBalance, accountType) {
  const [deposits, setDeposits] = useState(0);
  const [withdrawals, setWithdrawals] = useState(0);
  const [buys, setBuys] = useState(0);
  const [sells, setSells] = useState(0);
  const [amountInput, setAmountInput] = useState('');
  const [validationError, setValidationError] = useState('');

  const sodTdBalance = startingBalance;
  const baseCalc = sodTdBalance + deposits - withdrawals;
  const cashBp = sodTdBalance + deposits - withdrawals - buys + sells;
  const availableToWithdraw = Math.min(baseCalc, cashBp);

  const unsettledCash = sells;
  const settledCash = sodTdBalance + deposits - withdrawals - buys;
  const cashBalance = settledCash + unsettledCash;
  const availableToTransferToday = cashBp - unsettledCash;
  const availWithoutInterest = Math.max(settledCash, 0);

  const isMargin = accountType === 'MARGIN';

  const clearError = useCallback(() => setValidationError(''), []);

  const handleAction = useCallback(
    (type) => {
      const val = parseFloat(amountInput);
      if (isNaN(val) || val <= 0) return;
      setValidationError('');

      switch (type) {
        case 'DEPOSIT':
          setDeposits((p) => p + val);
          break;
        case 'WITHDRAW':
          if (val > availableToWithdraw) {
            setValidationError('Insufficient available funds for this withdrawal.');
            return;
          }
          setWithdrawals((p) => p + val);
          break;
        case 'BUY':
          if (val > cashBp) {
            setValidationError('Insufficient buying power for this trade.');
            return;
          }
          setBuys((p) => p + val);
          break;
        case 'SELL':
          setSells((p) => p + val);
          break;
        default:
          return;
      }

      setAmountInput('');
    },
    [amountInput, availableToWithdraw, cashBp],
  );

  const resetSimulation = useCallback(() => {
    setDeposits(0);
    setWithdrawals(0);
    setBuys(0);
    setSells(0);
    setAmountInput('');
    setValidationError('');
  }, []);

  const loadScenarioDoubleSpend = useCallback(() => {
    setDeposits(0);
    setWithdrawals(0);
    setBuys(startingBalance);
    setSells(0);
    setAmountInput('');
    setValidationError('');
  }, [startingBalance]);

  const loadScenarioIntradaySell = useCallback(() => {
    setDeposits(0);
    setWithdrawals(0);
    setBuys(0);
    setSells(SCENARIO_INTRADAY_SELL_AMOUNT);
    setAmountInput('');
    setValidationError('');
  }, []);

  const values = useMemo(
    () => ({
      sodTdBalance,
      deposits,
      withdrawals,
      buys,
      sells,
      baseCalc,
      cashBp,
      availableToWithdraw,
      unsettledCash,
      settledCash,
      cashBalance,
      availableToTransferToday,
      availWithoutInterest,
      isMargin,
    }),
    [
      sodTdBalance, deposits, withdrawals, buys, sells,
      baseCalc, cashBp, availableToWithdraw,
      unsettledCash, settledCash, cashBalance,
      availableToTransferToday, availWithoutInterest, isMargin,
    ],
  );

  return {
    values,
    amountInput,
    setAmountInput,
    validationError,
    clearError,
    handleAction,
    resetSimulation,
    loadScenarioDoubleSpend,
    loadScenarioIntradaySell,
  };
}
