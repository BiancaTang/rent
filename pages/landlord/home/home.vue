<template>
	<view class="container">
		<!-- 统计卡片 -->
		<view class="stats-card">
			<view class="stat-item">
				<text class="stat-num">{{ stats.houseCount }}</text>
				<text class="stat-label">房源数</text>
			</view>
			<view class="stat-item">
				<text class="stat-num">{{ stats.tenantCount }}</text>
				<text class="stat-label">租客数</text>
			</view>
			<view class="stat-item">
				<text class="stat-num">{{ stats.unpaidCount }}</text>
				<text class="stat-label">待收款</text>
			</view>
			<view class="stat-item">
				<text class="stat-num">¥{{ stats.totalUnpaid }}</text>
				<text class="stat-label">待收金额</text>
			</view>
		</view>

		<!-- 功能入口 -->
		<view class="menu-section">
			<view class="menu-item" @click="goTo('/pages/landlord/houses/houses')">
				<view class="menu-icon" style="background: #FF9500;">🏠</view>
				<view class="menu-info">
					<text class="menu-name">房源管理</text>
					<text class="menu-desc">添加、编辑房源信息</text>
				</view>
				<text class="menu-arrow">›</text>
			</view>

			<view class="menu-item" @click="goTo('/pages/landlord/tenants/tenants')">
				<view class="menu-icon" style="background: #5856D6;">👥</view>
				<view class="menu-info">
					<text class="menu-name">租客管理</text>
					<text class="menu-desc">绑定租客、查看信息</text>
				</view>
				<text class="menu-arrow">›</text>
			</view>

			<view class="menu-item" @click="goTo('/pages/landlord/bills/bills')">
				<view class="menu-icon" style="background: #34C759;">💰</view>
				<view class="menu-info">
					<text class="menu-name">账单管理</text>
					<text class="menu-desc">生成账单、收款记录</text>
				</view>
				<text class="menu-arrow">›</text>
			</view>
		</view>

		<!-- 快捷操作 -->
		<view class="quick-section">
			<view class="section-title">快捷操作</view>
			<view class="quick-grid">
				<view class="quick-item" @click="goTo('/pages/landlord/houses/addHouse/addHouse')">
					<view class="quick-icon">➕</view>
					<text class="quick-text">添加房源</text>
				</view>
				<view class="quick-item" @click="goTo('/pages/landlord/tenants/bindTenant/bindTenant')">
					<view class="quick-icon">🔗</view>
					<text class="quick-text">绑定租客</text>
				</view>
				<view class="quick-item" @click="goTo('/pages/landlord/bills/createBill/createBill')">
					<view class="quick-icon">📋</view>
					<text class="quick-text">生成账单</text>
				</view>
				<view class="quick-item" @click="remindAll">
					<view class="quick-icon">🔔</view>
					<text class="quick-text">一键催租</text>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			stats: {
				houseCount: 0,
				tenantCount: 0,
				unpaidCount: 0,
				totalUnpaid: 0
			}
		}
	},
	onShow() {
		this.loadStats()
	},
	methods: {
		goTo(url) {
			uni.navigateTo({ url })
		},
		async loadStats() {
			const db = uniCloud.database()
			const openid = uni.getStorageSync('openid')
			
			try {
				// 获取房源数
				const houseRes = await db.collection('houses').where({ ownerId: openid }).count()
				this.stats.houseCount = houseRes.total
				
				// 获取租客数
				const tenantRes = await db.collection('tenants').where({ landlordId: openid, status: 'active' }).count()
				this.stats.tenantCount = tenantRes.total
				
				// 获取待收账单
				const billRes = await db.collection('bills').where({ landlordId: openid, status: 'unpaid' }).get()
				this.stats.unpaidCount = billRes.data.length
				this.stats.totalUnpaid = billRes.data.reduce((sum, b) => sum + b.amount, 0)
			} catch (e) {
				console.error('加载统计失败', e)
			}
		},
		async remindAll() {
			uni.showLoading({ title: '发送中...' })
			try {
				const db = uniCloud.database()
				const openid = uni.getStorageSync('openid')
				const res = await db.callFunction({
					name: 'bill',
					data: {
						action: 'remindAll',
						landlordId: openid
					}
				})
				uni.hideLoading()
				if (res.result.success) {
					uni.showToast({ title: '催租提醒已发送', icon: 'success' })
				}
			} catch (e) {
				uni.hideLoading()
				uni.showToast({ title: '发送失败', icon: 'none' })
			}
		}
	}
}
</script>

<style>
.container {
	padding: 20rpx;
}

.stats-card {
	display: flex;
	background: linear-gradient(135deg, #007AFF, #5856D6);
	border-radius: 24rpx;
	padding: 40rpx 20rpx;
	margin-bottom: 30rpx;
}

.stat-item {
	flex: 1;
	display: flex;
	flex-direction: column;
	align-items: center;
	color: #fff;
}

.stat-num {
	font-size: 40rpx;
	font-weight: bold;
	margin-bottom: 10rpx;
}

.stat-label {
	font-size: 24rpx;
	opacity: 0.8;
}

.menu-section {
	background: #fff;
	border-radius: 20rpx;
	overflow: hidden;
	margin-bottom: 30rpx;
}

.menu-item {
	display: flex;
	align-items: center;
	padding: 30rpx;
	border-bottom: 1rpx solid #f0f0f0;
}

.menu-item:last-child {
	border-bottom: none;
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
	font-size: 32rpx;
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

.quick-section {
	background: #fff;
	border-radius: 20rpx;
	padding: 30rpx;
}

.section-title {
	font-size: 30rpx;
	font-weight: bold;
	color: #333;
	margin-bottom: 30rpx;
}

.quick-grid {
	display: grid;
	grid-template-columns: repeat(4, 1fr);
	gap: 20rpx;
}

.quick-item {
	display: flex;
	flex-direction: column;
	align-items: center;
}

.quick-icon {
	width: 90rpx;
	height: 90rpx;
	background: #f5f5f5;
	border-radius: 20rpx;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 40rpx;
	margin-bottom: 12rpx;
}

.quick-text {
	font-size: 24rpx;
	color: #666;
}
</style>
