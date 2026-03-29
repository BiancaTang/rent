<template>
	<view class="container">
		<!-- 房源筛选 -->
		<view v-if="houses.length > 1" class="filter-section">
			<picker mode="selector" :range="houseOptions" range-key="name" @change="onHouseChange">
				<view class="filter-picker">
					<text>{{ selectedHouseName || '全部房源' }}</text>
					<text class="arrow">▼</text>
				</view>
			</picker>
		</view>

		<!-- 租客列表 -->
		<view v-if="tenants.length > 0" class="tenant-list">
			<view v-for="item in tenants" :key="item._id" class="tenant-card">
				<view class="tenant-avatar">
					<text>{{ item.name ? item.name[0] : '?' }}</text>
				</view>
				<view class="tenant-info">
					<view class="tenant-header">
						<text class="tenant-name">{{ item.name }}</text>
						<view class="tenant-status" :class="item.status === 'active' ? 'status-active' : 'status-expired'">
							{{ item.status === 'active' ? '租住中' : '已退租' }}
						</view>
					</view>
					<view class="tenant-detail">
						<text>📱 {{ item.phone }}</text>
					</view>
					<view class="tenant-detail">
						<text>🏠 {{ item.houseName }}</text>
					</view>
					<view class="tenant-detail">
						<text>📅 租期：{{ item.startDate }} ~ {{ item.endDate }}</text>
					</view>
				</view>
				<view class="tenant-actions">
					<view class="action-btn remind" @click="remind(item)" v-if="item.status === 'active'">催租</view>
					<view class="action-btn expire" @click="expireTenant(item)" v-if="item.status === 'active'">退租</view>
				</view>
			</view>
		</view>

		<!-- 空状态 -->
		<view v-else class="empty-state">
			<view class="empty-icon">👥</view>
			<text class="empty-text">暂无租客</text>
			<text class="empty-desc">点击下方按钮绑定租客</text>
		</view>

		<!-- 添加按钮 -->
		<view class="add-btn" @click="bindTenant">
			<text class="add-icon">+</text>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			houses: [],
			houseOptions: [{ _id: '', name: '全部房源' }],
			selectedHouseId: '',
			selectedHouseName: '',
			tenants: []
		}
	},
	onLoad(options) {
		if (options.houseId) {
			this.selectedHouseId = options.houseId
			this.selectedHouseName = options.houseName
		}
		this.loadHouses()
	},
	onShow() {
		this.loadTenants()
	},
	methods: {
		async loadHouses() {
			const db = uniCloud.database()
			const openid = uni.getStorageSync('openid')
			
			try {
				const res = await db.collection('houses').where({ ownerId: openid }).get()
				this.houses = res.data || []
				this.houseOptions = [{ _id: '', name: '全部房源' }, ...res.data]
			} catch (e) {
				console.error('加载房源失败', e)
			}
		},
		onHouseChange(e) {
			const idx = e.detail.value
			this.selectedHouseId = this.houseOptions[idx]._id
			this.selectedHouseName = this.houseOptions[idx].name
			this.loadTenants()
		},
		async loadTenants() {
			const db = uniCloud.database()
			const openid = uni.getStorageSync('openid')
			
			try {
				let query = { landlordId: openid }
				if (this.selectedHouseId) {
					query.houseId = this.selectedHouseId
				}
				
				const res = await db.collection('tenants').where(query).orderBy('createTime', 'desc').get()
				
				// 获取房源信息
				for (let tenant of res.data) {
					const house = this.houses.find(h => h._id === tenant.houseId)
					tenant.houseName = house ? house.name : '未知房源'
				}
				
				this.tenants = res.data || []
			} catch (e) {
				console.error('加载租客失败', e)
			}
		},
		bindTenant() {
			if (this.houses.length === 0) {
				return uni.showToast({ title: '请先添加房源', icon: 'none' })
			}
			uni.navigateTo({
				url: `/pages/landlord/tenants/bindTenant/bindTenant?houseId=${this.selectedHouseId}&houseName=${this.selectedHouseName}`
			})
		},
		async remind(item) {
			uni.showLoading({ title: '发送中...' })
			try {
				const db = uniCloud.database()
				await db.callFunction({
					name: 'bill',
					data: {
						action: 'remind',
						tenantId: item._id
					}
				})
				uni.hideLoading()
				uni.showToast({ title: '催租提醒已发送', icon: 'success' })
			} catch (e) {
				uni.hideLoading()
				uni.showToast({ title: '发送失败', icon: 'none' })
			}
		},
		async expireTenant(item) {
			uni.showModal({
				title: '确认退租',
				content: `确定 "${item.name}" 退租吗？`,
				success: async (res) => {
					if (res.confirm) {
						const db = uniCloud.database()
						try {
							await db.collection('tenants').doc(item._id).update({ status: 'expired' })
							// 更新房源状态
							await db.collection('houses').doc(item.houseId).update({ status: 'inactive' })
							uni.showToast({ title: '操作成功' })
							this.loadTenants()
						} catch (e) {
							uni.showToast({ title: '操作失败', icon: 'none' })
						}
					}
				}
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

.filter-section {
	margin-bottom: 20rpx;
}

.filter-picker {
	background: #fff;
	padding: 24rpx 30rpx;
	border-radius: 16rpx;
	display: flex;
	justify-content: space-between;
	align-items: center;
	font-size: 28rpx;
}

.arrow {
	color: #999;
	font-size: 24rpx;
}

.tenant-card {
	background: #fff;
	border-radius: 20rpx;
	padding: 30rpx;
	margin-bottom: 20rpx;
	display: flex;
	align-items: flex-start;
}

.tenant-avatar {
	width: 90rpx;
	height: 90rpx;
	background: linear-gradient(135deg, #007AFF, #5856D6);
	border-radius: 50%;
	display: flex;
	align-items: center;
	justify-content: center;
	color: #fff;
	font-size: 36rpx;
	font-weight: bold;
	margin-right: 24rpx;
	flex-shrink: 0;
}

.tenant-info {
	flex: 1;
}

.tenant-header {
	display: flex;
	align-items: center;
	margin-bottom: 12rpx;
}

.tenant-name {
	font-size: 32rpx;
	font-weight: bold;
	color: #333;
	margin-right: 16rpx;
}

.tenant-status {
	font-size: 22rpx;
	padding: 4rpx 12rpx;
	border-radius: 8rpx;
}

.status-active {
	background: #E8F5E9;
	color: #4CAF50;
}

.status-expired {
	background: #F5F5F5;
	color: #999;
}

.tenant-detail {
	font-size: 26rpx;
	color: #666;
	margin-bottom: 6rpx;
}

.tenant-actions {
	display: flex;
	flex-direction: column;
	gap: 12rpx;
}

.action-btn {
	font-size: 24rpx;
	padding: 12rpx 24rpx;
	border-radius: 20rpx;
	text-align: center;
}

.action-btn.remind {
	background: #FFF3E0;
	color: #FF9800;
}

.action-btn.expire {
	background: #F5F5F5;
	color: #999;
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
