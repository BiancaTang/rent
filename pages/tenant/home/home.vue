<template>
	<view class="container">
		<!-- 未绑定提示 -->
		<view v-if="!tenantInfo" class="bind-tip">
			<view class="tip-icon">🔗</view>
			<text class="tip-text">您还未绑定房源</text>
			<text class="tip-desc">请让房东为您创建租客账户后再来</text>
		</view>

		<!-- 租客信息 -->
		<view v-else>
			<view class="info-card">
				<view class="user-info">
					<view class="avatar">{{ tenantInfo.name ? tenantInfo.name[0] : '?' }}</view>
					<view class="info">
						<text class="name">{{ tenantInfo.name }}</text>
						<text class="phone">📱 {{ tenantInfo.phone }}</text>
					</view>
				</view>
				<view class="house-info">
					<text class="house-name">🏠 {{ tenantInfo.houseName }}</text>
					<text class="house-address">{{ tenantInfo.houseAddress }}</text>
				</view>
				<view class="rent-info">
					<view class="rent-item">
						<text class="rent-label">月租金</text>
						<text class="rent-value">¥{{ tenantInfo.rent }}</text>
					</view>
					<view class="rent-item">
						<text class="rent-label">收租日</text>
						<text class="rent-value">每月{{ tenantInfo.rentDay }}号</text>
					</view>
					<view class="rent-item">
						<text class="rent-label">租约状态</text>
						<text class="rent-value status-active">租住中</text>
					</view>
				</view>
			</view>

			<!-- 待支付账单 -->
			<view v-if="unpaidBills.length > 0" class="section">
				<view class="section-title">
					<text>待支付账单</text>
					<view class="badge">{{ unpaidBills.length }}</view>
				</view>
				<view v-for="bill in unpaidBills" :key="bill._id" class="bill-card" @click="goToPay(bill)">
					<view class="bill-month">{{ bill.month }} 月租金</view>
					<view class="bill-amount">¥{{ bill.amount }}</view>
					<view class="bill-pay-btn">去支付</view>
				</view>
			</view>

			<!-- 快捷入口 -->
			<view class="menu-section">
				<view class="menu-item" @click="goToBills">
					<view class="menu-icon" style="background: #34C759;">📋</view>
					<view class="menu-info">
						<text class="menu-name">我的账单</text>
						<text class="menu-desc">查看全部账单记录</text>
					</view>
					<text class="menu-arrow">›</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			tenantInfo: null,
			unpaidBills: []
		}
	},
	onShow() {
		this.loadData()
	},
	methods: {
		async loadData() {
			const db = uniCloud.database()
			const openid = uni.getStorageSync('openid')
			
			if (!openid) {
				console.log('用户未登录')
				return
			}
			
			// 查询租客信息
			try {
				const tenantRes = await db.collection('tenants').where({ 
					openid: openid,
					status: 'active'
				}).get()
				
				if (tenantRes.data && tenantRes.data.length > 0) {
					const tenant = tenantRes.data[0]
					
					// 获取房源信息
					const houseRes = await db.collection('houses').doc(tenant.houseId).get()
					const house = houseRes.data
					
					this.tenantInfo = {
						...tenant,
						houseName: house ? house.name : '',
						houseAddress: house ? house.address : '',
						rent: house ? house.rent : 0,
						rentDay: house ? house.rentDay : 1
					}
					
					// 加载待支付账单
					this.loadUnpaidBills(tenant._id)
				}
			} catch (e) {
				console.error('加载数据失败', e)
			}
		},
		async loadUnpaidBills(tenantId) {
			const db = uniCloud.database()
			
			try {
				const res = await db.collection('bills').where({
					tenantId: tenantId,
					status: 'unpaid'
				}).orderBy('createTime', 'desc').get()
				
				this.unpaidBills = res.data || []
			} catch (e) {
				console.error('加载账单失败', e)
			}
		},
		goToPay(bill) {
			uni.navigateTo({
				url: `/pages/tenant/pay/pay?billId=${bill._id}&amount=${bill.amount}&month=${bill.month}`
			})
		},
		goToBills() {
			uni.navigateTo({
				url: '/pages/tenant/bills/bills'
			})
		}
	}
}
</script>

<style>
.container {
	padding: 20rpx;
}

.bind-tip {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 100rpx 0;
}

.tip-icon {
	font-size: 120rpx;
	margin-bottom: 30rpx;
}

.tip-text {
	font-size: 32rpx;
	color: #333;
	margin-bottom: 10rpx;
}

.tip-desc {
	font-size: 26rpx;
	color: #999;
}

.info-card {
	background: linear-gradient(135deg, #007AFF, #5856D6);
	border-radius: 24rpx;
	padding: 40rpx;
	color: #fff;
	margin-bottom: 30rpx;
}

.user-info {
	display: flex;
	align-items: center;
	margin-bottom: 30rpx;
}

.avatar {
	width: 100rpx;
	height: 100rpx;
	background: rgba(255,255,255,0.3);
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 44rpx;
	font-weight: bold;
	margin-right: 24rpx;
}

.info {
	display: flex;
	flex-direction: column;
}

.name {
	font-size: 36rpx;
	font-weight: bold;
	margin-bottom: 8rpx;
}

.phone {
	font-size: 26rpx;
	opacity: 0.8;
}

.house-info {
	background: rgba(255,255,255,0.15);
	border-radius: 16rpx;
	padding: 24rpx;
	margin-bottom: 30rpx;
}

.house-name {
	display: block;
	font-size: 30rpx;
	margin-bottom: 8rpx;
}

.house-address {
	font-size: 26rpx;
	opacity: 0.8;
}

.rent-info {
	display: flex;
	justify-content: space-between;
}

.rent-item {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.rent-label {
	font-size: 24rpx;
	opacity: 0.8;
	margin-bottom: 8rpx;
}

.rent-value {
	font-size: 32rpx;
	font-weight: bold;
}

.status-active {
	color: #81FF81;
}

.section {
	margin-bottom: 30rpx;
}

.section-title {
	display: flex;
	align-items: center;
	font-size: 30rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 20rpx;
}

.badge {
	background: #F44336;
	color: #fff;
	font-size: 22rpx;
	padding: 4rpx 12rpx;
	border-radius: 20rpx;
	margin-left: 12rpx;
}

.bill-card {
	background: #fff;
	border-radius: 16rpx;
	padding: 30rpx;
	margin-bottom: 16rpx;
	display: flex;
	align-items: center;
}

.bill-month {
	flex: 1;
	font-size: 28rpx;
	color: #333;
}

.bill-amount {
	font-size: 36rpx;
	font-weight: bold;
	color: #FF6B6B;
	margin-right: 20rpx;
}

.bill-pay-btn {
	background: linear-gradient(135deg, #007AFF, #5856D6);
	color: #fff;
	font-size: 26rpx;
	padding: 16rpx 30rpx;
	border-radius: 30rpx;
}

.menu-section {
	background: #fff;
	border-radius: 20rpx;
	overflow: hidden;
}

.menu-item {
	display: flex;
	align-items: center;
	padding: 30rpx;
}

.menu-icon {
	width: 80rpx;
	height: 80rpx;
	border-radius: 16rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 40rpx;
	margin-right: 20rpx;
}

.menu-info {
	flex: 1;
	display: flex;
	flex-direction: column;
}

.menu-name {
	font-size: 30rpx;
	font-weight: 500;
	color: #333;
	margin-bottom: 6rpx;
}

.menu-desc {
	font-size: 24rpx;
	color: #999;
}

.menu-arrow {
	font-size: 40rpx;
	color: #ccc;
}
</style>
