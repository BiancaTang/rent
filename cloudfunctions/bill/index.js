// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  const { action, tenantId, billId, landlordId } = event
  
  try {
    switch (action) {
      case 'remind':
        // 发送催租提醒给指定租客
        return await sendRemind(tenantId, billId)
        
      case 'remindAll':
        // 发送催租提醒给所有未缴费租客
        return await sendRemindAll(landlordId)
        
      default:
        return { success: false, message: '未知操作' }
    }
  } catch (e) {
    return { success: false, error: e.message }
  }
}

// 发送单个提醒
async function sendRemind(tenantId, billId) {
  // 获取租客信息
  const tenantRes = await db.collection('tenants').doc(tenantId).get()
  const tenant = tenantRes.data
  
  if (!tenant || !tenant.openid) {
    return { success: false, message: '租客未绑定微信' }
  }
  
  // 获取账单信息
  let billInfo = ''
  if (billId) {
    const billRes = await db.collection('bills').doc(billId).get()
    billInfo = billRes.data
  }
  
  // TODO: 发送订阅消息
  // 这里需要配置微信订阅消息模板
  try {
    await cloud.openapi.subscribeMessage.send({
      touser: tenant.openid,
      templateId: 'YOUR_TEMPLATE_ID',
      data: {
        thing1: { value: '房租提醒' },
        thing2: { value: tenant.houseName || '租房' },
        amount3: { value: billInfo ? billInfo.amount + '元' : '待查' },
        time5: { value: new Date().toLocaleDateString() }
      }
    })
  } catch (e) {
    console.log('发送订阅消息失败', e)
  }
  
  return { success: true, message: '提醒已发送' }
}

// 发送全部提醒
async function sendRemindAll(landlordId) {
  // 获取所有未支付账单
  const billsRes = await db.collection('bills').where({
    landlordId: landlordId,
    status: 'unpaid'
  }).get()
  
  const bills = billsRes.data || []
  let successCount = 0
  
  for (const bill of bills) {
    const result = await sendRemind(bill.tenantId, bill._id)
    if (result.success) successCount++
  }
  
  return { success: true, message: `已发送 ${successCount} 条提醒` }
}
