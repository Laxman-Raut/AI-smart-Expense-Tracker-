const mongoose = require("mongoose");
const Transaction = require("../transaction/model");
// Dashboard Summary
const getDashboardSummary = async (userId) => {
  const transactions = await Transaction.find({
    user: userId,
  });

  let totalIncome = 0;
  let totalExpense = 0;

  transactions.forEach((transaction) => {
    if (transaction.type === "income") {
      totalIncome += transaction.amount;
    } else {
      totalExpense += transaction.amount;
    }
  });

  return {
    totalIncome,
    totalExpense,
    balance: totalIncome - totalExpense,
    transactionCount: transactions.length,
  };
};

// Recent Transactions
const getRecentTransactions = async (userId) => {
  return await Transaction.find({
    user: userId,
  })
    .sort({ createdAt: -1 })
    .limit(5);
};

// Monthly Analytics
const getMonthlyAnalytics = async (userId) => {
  const analytics = await Transaction.aggregate([

  {
    $match: {
      user: new mongoose.Types.ObjectId(userId),
    },
  },
  {
      $group: {
        _id: {
          month: {
            $month: "$transactionDate",
          },
        },
        income: {
          $sum: {
            $cond: [
              { $eq: ["$type", "income"] },
              "$amount",
              0,
            ],
          },
        },
        expense: {
          $sum: {
            $cond: [
              { $eq: ["$type", "expense"] },
              "$amount",
              0,
            ],
          },
        },
      },
    },
    {
      $sort: {
        "_id.month": 1,
      },
    },
  ]);

  return analytics;
};

module.exports = {
  getDashboardSummary,
  getRecentTransactions,
  getMonthlyAnalytics,
};