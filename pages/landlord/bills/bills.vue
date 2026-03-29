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
					<view class="bill-house">{{ item.houseName }}</view>
					<view class="bill-status" :class="item.status === 'paid' ? 'status-paid' : 'status-unpaid'">
						{{ item.status === 'paid' ? '已支付' : '待支付' }}
					</view>
				</view>
				<view class="bill-body">
					<view class="bill-info">
						<text class="bill-label">租客：{{ item.tenantName }}</text>
						<text class="bill-label">月份：{{ item.month }}</text>
					</view>
					<view class="bill-amount">
						<text class="amount-value">¥{{ item.amount }}</text>
					</view>
				</view>
				<view class="bill-footer">
					<text v-if="item.status === 'paid'" class="paid-time">支付时间：{{ formatTime(item.paidTime) }}</text>
					<text v-else class="unpaid-time">创建时间：{{ formatTime(item.createTime) }}</text>
					<view v-if="item.status === 'unpaid'" class="bill-actions">
						<view class="action-btn remind" @click="remind(item)">催租</view>
					</view>
				</view>
			</view>
		</view>

		<!-- 空状态 -->
		<view v-else class="empty-state">
			<view class="empty-icon">📋</view>
			<text class="empty-text">暂无账单</text>
			<text class="empty-desc">点击下方按钮生成账单</text>
		</view>

		<!-- 添加按钮 -->
		<view class="add-btn" @click="createBill">
			<text class="add-icon">+</text>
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
			houses: [],
			tenants: []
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
			
			// 加载房源
			const houseRes = await db.collection('houses').where({ ownerId: openid }).get()
			this.houses = houseRes.data || []
			
			// 加载租客
			const tenantRes = await db.collection('tenants').where({ landlordId: openid, status: 'active' }).get()
			this.tenants = tenantRes.data || []
			
			this.loadBills()
		},
		async loadBills() {
			const db = uniCloud.database()
			const openid = uni.getStorageSync('openid')
			
			try {
				let query = { landlordId: openid }
				if (this.filterStatus) {
					query.status = this.filterStatus
				}
				
				const res = await db.collection('bills').where(query).orderBy('createTime', 'desc').get()
				
				// 补充房源和租客信息
				for (let bill of res.data) {
					const house = this.houses.find(h => h._id === bill.houseId)
					const tenant = this.tenants.find(t => t._id === bill.tenantId)
					bill.houseName = house ? house.name : '未知房源'
					bill.tenantName = tenant ? tenant.name : '未知租客'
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
		async remind(item) {
			uni.showLoading({ title: '发送中...' })
			try {
				const db = uniCloud.database()
				await db.callFunction({
					name: 'bill',
					data: {
						action: 'remind',
						tenantId: item.tenantId,
						billId: item._id
					}
				})
				uni.hideLoading()
				uni.showToast({ title: '催租提醒已发送', icon: 'success' })
			} catch (e) {
				uni.hideLoading()
				uni.showToast({ title: '发送失败', icon: 'none' })
			}
		},
		createBill() {
			uni.navigateTo({
				url: '/pages/landlord/bills/createBill/createBill'
			})
		}
	}
}
</script>

<style>
.container {
	padding: 20rpx;
	padding-bottom: 120rpx;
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

.bill-house {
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
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-top: 20rpx;
}

.paid-time, .unpaid-time {
	font-size: 24rpx;
	color: #999;
}

.bill-actions {
	display: flex;
	gap: 16rpx;
}

.action-btn {
	font-size: 24rpx;
	padding: 12rpx 24rpx;
	border-radius: 20rpx;
}

.action-btn.remind {
	background: #FFF3E0;
	color: #FF9800;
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
	margin-bottom: 10rpx;
}

.empty-desc {
	font-size: 26rpx;
	color: #999;
}

.add-btn {
	position: fixed;
	bottom: 60rpx;
	right: 40rpx;
	width: 100rpx;
	height: 100rpx;
	background: linear-gradient(135deg, #007AFF, #5856D6);
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	box-shadow: 0 8rpx 20rpx rgba(0,122,255,0.4);
}

.add-icon {
	font-size: 60rpx;
	color: #fff;
	font-weight: 300;
}
</style>
