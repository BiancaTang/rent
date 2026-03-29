<template>
	<view class="container">
		<!-- 房源列表 -->
		<view v-if="houses.length > 0" class="house-list">
			<view v-for="item in houses" :key="item._id" class="house-card" @click="viewDetail(item)">
				<view class="house-header">
					<text class="house-name">{{ item.name }}</text>
					<view class="house-tag" :class="item.status === 'active' ? 'tag-active' : 'tag-inactive'">
						{{ item.status === 'active' ? '已出租' : '待出租' }}
					</view>
				</view>
				<view class="house-info">
					<text class="house-address">📍 {{ item.address }}</text>
				</view>
				<view class="house-footer">
					<view class="house-rent">
						<text class="rent-label">月租金</text>
						<text class="rent-price">¥{{ item.rent }}</text>
					</view>
					<view class="house-rent-day">
						<text class="rent-day-label">收租日</text>
						<text class="rent-day-value">每月{{ item.rentDay }}号</text>
					</view>
				</view>
				<view class="house-actions">
					<view class="action-btn edit" @click.stop="editHouse(item)">编辑</view>
					<view class="action-btn delete" @click.stop="deleteHouse(item)">删除</view>
				</view>
			</view>
		</view>

		<!-- 空状态 -->
		<view v-else class="empty-state">
			<view class="empty-icon">🏠</view>
			<text class="empty-text">暂无房源</text>
			<text class="empty-desc">点击下方按钮添加第一个房源</text>
		</view>

		<!-- 添加按钮 -->
		<view class="add-btn" @click="addHouse">
			<text class="add-icon">+</text>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			houses: []
		}
	},
	onShow() {
		this.loadHouses()
	},
	methods: {
		async loadHouses() {
			const db = uniCloud.database()
			const openid = uni.getStorageSync('openid')
			
			try {
				const res = await db.collection('houses').where({ ownerId: openid }).orderBy('createTime', 'desc').get()
				this.houses = res.data || []
			} catch (e) {
				console.error('加载房源失败', e)
			}
		},
		viewDetail(item) {
			uni.navigateTo({
				url: `/pages/landlord/tenants/tenants?houseId=${item._id}&houseName=${item.name}`
			})
		},
		editHouse(item) {
			uni.navigateTo({
				url: `/pages/landlord/houses/addHouse/addHouse?id=${item._id}&name=${item.name}&address=${item.address}&rent=${item.rent}&rentDay=${item.rentDay}`
			})
		},
		async deleteHouse(item) {
			uni.showModal({
				title: '确认删除',
				content: `确定删除 "${item.name}" 吗？`,
				success: async (res) => {
					if (res.confirm) {
						const db = uniCloud.database()
						try {
							await db.collection('houses').doc(item._id).remove()
							uni.showToast({ title: '删除成功' })
							this.loadHouses()
						} catch (e) {
							uni.showToast({ title: '删除失败', icon: 'none' })
						}
					}
				}
			})
		},
		addHouse() {
			uni.navigateTo({
				url: '/pages/landlord/houses/addHouse/addHouse'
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

.house-card {
	background: #fff;
	border-radius: 20rpx;
	padding: 30rpx;
	margin-bottom: 20rpx;
	box-shadow: 0 2rpx 10rpx rgba(0,0,0,0.05);
}

.house-header {
	display: flex;
	justify-content: space-between;
	align-items: center;
	margin-bottom: 20rpx;
}

.house-name {
	font-size: 34rpx;
	font-weight: bold;
	color: #333;
}

.house-tag {
	font-size: 24rpx;
	padding: 6rpx 16rpx;
	border-radius: 20rpx;
}

.tag-active {
	background: #E8F5E9;
	color: #4CAF50;
}

.tag-inactive {
	background: #FFF3E0;
	color: #FF9800;
}

.house-info {
	margin-bottom: 20rpx;
}

.house-address {
	font-size: 28rpx;
	color: #666;
}

.house-footer {
	display: flex;
	justify-content: space-between;
	padding: 20rpx 0;
	border-top: 1rpx solid #f0f0f0;
	border-bottom: 1rpx solid #f0f0f0;
}

.house-rent, .house-rent-day {
	display: flex;
	flex-direction: column;
}

.rent-label, .rent-day-label {
	font-size: 24rpx;
	color: #999;
	margin-bottom: 6rpx;
}

.rent-price {
	font-size: 36rpx;
	font-weight: bold;
	color: #FF6B6B;
}

.rent-day-value {
	font-size: 28rpx;
	color: #333;
}

.house-actions {
	display: flex;
	justify-content: flex-end;
	margin-top: 20rpx;
	gap: 20rpx;
}

.action-btn {
	font-size: 26rpx;
	padding: 12rpx 30rpx;
	border-radius: 30rpx;
}

.action-btn.edit {
	background: #E3F2FD;
	color: #2196F3;
}

.action-btn.delete {
	background: #FFEBEE;
	color: #F44336;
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
