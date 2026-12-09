export const PRICING_PACKAGES = [
  {id:'single',price:2.99,passes:1,recommended:false},
  {id:'bundle-3',price:6.99,passes:3,recommended:true},
  {id:'bundle-5',price:9.99,passes:5,recommended:false}
];
export const getPackage = id => PRICING_PACKAGES.find(item=>item.id===id) || null;
