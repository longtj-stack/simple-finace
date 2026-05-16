import React from 'react';
import { DatePicker } from 'antd';
import dayjs from 'dayjs';
import { useFinanceStore } from '../../stores/financeStore';

const MonthSelector: React.FC = () => {
  const { currentMonth, setCurrentMonth } = useFinanceStore();

  return (
    <DatePicker
      picker="month"
      value={dayjs(currentMonth)}
      onChange={(date) => {
        if (date) {
          setCurrentMonth(date.format('YYYY-MM'));
        }
      }}
      allowClear={false}
      style={{ width: 160 }}
    />
  );
};

export default MonthSelector;
