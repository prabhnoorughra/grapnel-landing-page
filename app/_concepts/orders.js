export const samples = [
  {symbol:"AAPL",quantity:"2.5",price:"$230.02",total:"575.05",cash:"99,424.95"},
  {symbol:"BTC-USD",quantity:"0.005",price:"$100,010.00",total:"500.05",cash:"99,499.95"},
  {symbol:"TEST.REJECT",quantity:"1",price:null,total:"0",cash:"100,000.00"},
];

export const accountId = "pac_01m9m571nvfp8vwa7xrrpaeepf";

export function request({symbol,quantity}) {
  return {provider_account_id:accountId,symbol,side:"buy",type:"market",time_in_force:"day",quantity};
}

export function outcome({symbol,quantity,total,price}) {
  return {
    symbol, status:price?"filled":"rejected", filled_size:price?quantity:"0",
    filled_notional:total, rejection_reason:price?null:"provider_refused",
  };
}
