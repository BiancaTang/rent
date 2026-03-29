// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { action, billId, amount } = event
  
  try {
    switch (action) {
      case 'pay':
        // 处理支付
        return await handlePayment(wxContext.OPENID, billId, amount)
        
      case 'refund':
        // 处理退款
        return await handleRefund(billId, amount)
        
      default:
        return { success: false, message: '未知操作' }
    }
  } catch (e) {
    return { success: false, error: e.message }
  }
}

// 处理支付
async function handlePayment(openid, billId, amount) {
  // TODO: 实际项目中需要调用微信支付API
  // 以下为模拟支付流程
  
  // 1. 创建订单（统一下单）
  // const orderResult = await cloud.openapi.pay.unifiedorder({
  //   body: '房租支付',
  //   out_trade_no: 'ORDER_' + Date.now(),
  //   total_fee: amount * 100, // 单位：分
  //   trade_type: 'JSAPI',
  //   openid: openid
  // })
  
  // 2. 更新账单状态
  await db.collection('bills').doc(billId).update({
    data: {
      status: 'paid',
      paidTime: db.serverDate()
    }
  })
  
  return { 
    success: true, 
    message: '支付成功',
    // 实际项目中返回支付参数
    // payment: orderResult
  }
}

// 处理退款
async function handleRefund(billId, amount) {
  // TODO: 调用微信支付退款API
  // const refundResult = await cloud.openapi.pay.refund({
  //   out_trade_no: 'ORDER_xxx',
  //   out_refund_no: 'REFUND_' + Date.now(),
  //   total_fee: amount * 100,
  //   refund_fee: amount * 100
  // })
  
  // 更新账单状态
  await db.collection('bills').doc(billId).update({
    data: {
      status: 'refunded',
      refundTime: db.serverDate()
    }
  })
  
  return { success: true, message: '退款成功' }
}
