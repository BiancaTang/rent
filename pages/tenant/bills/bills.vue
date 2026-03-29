<template>
	<view class="container">
		<!-- 筛选 -->
		<view class="filter-tabs">
			<view 
				v-for="tab in tabs" 
				:key="tab.value" 
				class="tab-item" 
				:class="{ active: filterStatus === tab.value }"
				@click="changeFilter(tab.value)"
			>
				{{ tab.label }}
			</view>
		</view>

		<!-- 账单列表 -->
		<view v-if="bills.length > 0" class="bill-list">
			<view v-for="item in bills" :key="item._id" class="bill-card">
				<view class="bill-header">
					<view class="bill-month">{{ item.month }} 月租金</view>
					<view class="bill-status" :class="item.status === 'paid' ? 'status-paid' : 'status-unpaid'">
						{{ item.status === 'paid' ? '已支付' : '待支付' }}
					</view>
				</view>
				<view class="bill-body">
					<view class="bill-info">
						<text class="bill-label">房源：{{ item.houseName }}</text>
						<text v-if="item.status === 'paid'" class="bill-label">支付时间：{{ formatTime(item.paidTime) }}</text>
						<text v-else class="bill-label">账单生成时间：{{ formatTime(item.createTime) }}</text>
					</view>
					<view class="bill-amount">
						<text class="amount-value">¥{{ item.amount }}</text>
					</view>
				</view>
				<view v-if="item.status === 'unpaid'" class="bill-footer">
					<view class="pay-btn" @click="goToPay(item)">立即支付</view>
				</view>
			</view>
		</view>

		<!-- 空状态 -->
		<view v-else class="empty-state">
			<view class="empty-icon">📋</view>
			<text class="empty-text">暂无账单</text>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			tabs: [
				{ label: '全部', value: '' },
				{ label: '待支付', value: 'unpaid' },
				{ label: '已支付', value: 'paid' }
			],
			filterStatus: '',
			bills: [],
			tenantId: ''
		}
	},
	onShow() {
		this.loadData()
	},
	methods: {
		changeFilter(status) {
			this.filterStatus = status
			this.loadBills()
		},
		async loadData() {
			const db = uniCloud.database()
			const openid = uni.getStorageSync('openid')
			
			if (!openid) return
			
			// 获取租客ID
			const tenantRes = await db.collection('tenants').where({ 
				openid: openid,
				status: 'active'
			}).get()
			
			if (tenantRes.data && tenantRes.data.length > 0) {
				this.tenantId = tenantRes.data[0]._id
				this.loadBills()
			}
		},
		async loadBills() {
			const db = uniCloud.database()
			
			if (!this.tenantId) return
			
			try {
				let query = { tenantId: this.tenantId }
				if (this.filterStatus) {
					query.status = this.filterStatus
				}
				
				const res = await db.collection('bills').where(query).orderBy('createTime', 'desc').get()
				
				// 获取房源信息
				for (let bill of res.data) {
					const houseRes = await db.collection('houses').doc(bill.houseId).get()
					bill.houseName = houseRes.data ? houseRes.data.name : '未知房源'
				}
				
				this.bills = res.data || []
			} catch (e) {
				console.error('加载账单失败', e)
			}
		},
		formatTime(timestamp) {
			if (!timestamp) return '-'
			const date = new Date(timestamp)
			return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
		},
		goToPay(bill) {
			uni.navigateTo({
				url: `/pages/tenant/pay/pay?billId=${bill._id}&amount=${bill.amount}&month=${bill.month}`
			})
		}
	}
}
</script>

<style>
.container {
	padding: 20rpx;
}

.filter-tabs {
	display: flex;
	background: #fff;
	border-radius: 16rpx;
	padding: 8rpx;
	margin-bottom: 20rpx;
}

.tab-item {
	flex: 1;
	text-align: center;
	padding: 20rpx;
	font-size: 28rpx;
	color: #666;
	border-radius: 12rpx;
}

.tab-item.active {
	background: #007AFF;
	color: #fff;
}

.bill-card {
	background: #fff;
	border-radius: 20rpx;
	padding: 30rpx;
	margin-bottom: 20rpx;
}

.bill-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 20rpx;
}

.bill-month {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
}

.bill-status {
	font-size: 24rpx;
	padding: 6rpx 16rpx;
	border-radius: 20rpx;
}

.status-paid {
	background: #E8F5E9;
	color: #4CAF50;
}

.status-unpaid {
	background: #FFEBEE;
	color: #F44336;
}

.bill-body {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 20rpx 0;
	border-top: 1rpx solid #f0f0f0;
	border-bottom: 1rpx solid #f0f0f0;
}

.bill-info {
	display: flex;
	flex-direction: column;
}

.bill-label {
	font-size: 26rpx;
	color: #666;
	margin-bottom: 8rpx;
}

.bill-amount {
	text-align: right;
}

.amount-value {
	font-size: 44rpx;
	font-weight: bold;
	color: #FF6B6B;
}

.bill-footer {
	margin-top: 20rpx;
	display: flex;
	justify-content: flex-end;
}

.pay-btn {
	background: linear-gradient(135deg, #007AFF, #5856D6);
	color: #fff;
	font-size: 28rpx;
	padding: 20rpx 60rpx;
	border-radius: 40rpx;
}

.empty-state {
	display: flex;
	flex-direction: column;
	align-items: center;
	padding: 100rpx 0;
}

.empty-icon {
	font-size: 120rpx;
	margin-bottom: 30rpx;
}

.empty-text {
	font-size: 32rpx;
	color: #333;
}
</style>
