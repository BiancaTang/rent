<template>
	<view class="container">
		<view class="form-card">
			<view class="form-item">
				<text class="form-label">选择房源</text>
				<picker mode="selector" :range="houseOptions" range-key="name" @change="onHouseChange">
					<view class="form-picker">
						<text :class="form.houseId ? '' : 'placeholder'">{{ selectedHouseName || '请选择房源' }}</text>
						<text class="picker-arrow">›</text>
					</view>
				</picker>
			</view>

			<view class="form-item">
				<text class="form-label">选择租客</text>
				<picker mode="selector" :range="tenantOptions" range-key="name" @change="onTenantChange">
					<view class="form-picker">
						<text :class="form.tenantId ? '' : 'placeholder'">{{ selectedTenantName || '请选择租客' }}</text>
						<text class="picker-arrow">›</text>
					</view>
				</picker>
			</view>

			<view class="form-item">
				<text class="form-label">账单月份</text>
				<picker mode="date" fields="month" :value="form.month" @change="onMonthChange">
					<view class="form-picker">
						<text :class="form.month ? '' : 'placeholder'">{{ form.month || '请选择月份' }}</text>
						<text class="picker-arrow">›</text>
					</view>
				</picker>
			</view>

			<view class="form-item">
				<text class="form-label">租金金额（元）</text>
				<input v-model="form.amount" class="form-input" type="digit" placeholder="请输入租金金额" />
			</view>

			<view class="form-item" v-if="currentHouse">
				<text class="form-label">参考租金</text>
				<view class="rent-hint">该房源月租金为 ¥{{ currentHouse.rent }}</view>
			</view>
		</view>

		<view class="submit-btn" @click="submitForm">
			<text>生成账单</text>
		</view>
	</view>
</template>

<script>
export default {
	data() {
		return {
			houses: [],
			houseOptions: [],
			tenants: [],
			tenantOptions: [],
			selectedHouseName: '',
			selectedTenantName: '',
			currentHouse: null,
			form: {
				houseId: '',
				tenantId: '',
				month: '',
				amount: ''
			}
		}
	},
	onLoad() {
		this.loadData()
		// 默认选择当前月份
		const now = new Date()
		this.form.month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
	},
	methods: {
		async loadData() {
			const db = uniCloud.database()
			const openid = uni.getStorageSync('openid')
			
			// 加载房源
			const houseRes = await db.collection('houses').where({ ownerId: openid }).get()
			this.houses = houseRes.data || []
			this.houseOptions = houseRes.data || []
			
			// 加载租客
			const tenantRes = await db.collection('tenants').where({ landlordId: openid, status: 'active' }).get()
			this.tenants = tenantRes.data || []
			this.tenantOptions = tenantRes.data || []
		},
		onHouseChange(e) {
			const idx = e.detail.value
			this.form.houseId = this.houseOptions[idx]._id
			this.selectedHouseName = this.houseOptions[idx].name
			this.currentHouse = this.houses.find(h => h._id === this.form.houseId)
			this.form.amount = this.currentHouse ? this.currentHouse.rent : ''
			
			// 更新租客选项，只显示该房源的租客
			this.tenantOptions = this.tenants.filter(t => t.houseId === this.form.houseId)
			this.form.tenantId = ''
			this.selectedTenantName = ''
		},
		onTenantChange(e) {
			const idx = e.detail.value
			this.form.tenantId = this.tenantOptions[idx]._id
			this.selectedTenantName = this.tenantOptions[idx].name
		},
		onMonthChange(e) {
			this.form.month = e.detail.value
		},
		async submitForm() {
			// 表单验证
			if (!this.form.houseId) {
				return uni.showToast({ title: '请选择房源', icon: 'none' })
			}
			if (!this.form.tenantId) {
				return uni.showToast({ title: '请选择租客', icon: 'none' })
			}
			if (!this.form.month) {
				return uni.showToast({ title: '请选择账单月份', icon: 'none' })
			}
			if (!this.form.amount || parseFloat(this.form.amount) <= 0) {
				return uni.showToast({ title: '请输入有效金额', icon: 'none' })
			}

			const db = uniCloud.database()
			const openid = uni.getStorageSync('openid')

			uni.showLoading({ title: '生成中...' })

			try {
				// 检查当月是否已存在账单
				const checkRes = await db.collection('bills').where({
					tenantId: this.form.tenantId,
					month: this.form.month
				}).get()

				if (checkRes.data && checkRes.data.length > 0) {
					uni.hideLoading()
					return uni.showToast({ title: '该月账单已存在', icon: 'none' })
				}

				// 创建账单
				await db.collection('bills').add({
					houseId: this.form.houseId,
					tenantId: this.form.tenantId,
					landlordId: openid,
					amount: parseFloat(this.form.amount),
					month: this.form.month,
					status: 'unpaid',
					createTime: Date.now()
				})
				
				uni.hideLoading()
				uni.showToast({ title: '账单生成成功', icon: 'success' })
				setTimeout(() => {
					uni.navigateBack()
				}, 1500)
			} catch (e) {
				uni.hideLoading()
				uni.showToast({ title: '生成失败', icon: 'none' })
			}
		}
	}
}
</script>

<style>
.container {
	padding: 20rpx;
}

.form-card {
	background: #fff;
	border-radius: 20rpx;
}

.form-item {
	padding: 30rpx;
	border-bottom: 1rpx solid #f0f0f0;
}

.form-item:last-child {
	border-bottom: none;
}

.form-label {
	display: block;
	font-size: 28rpx;
	color: #333;
	margin-bottom: 16rpx;
	font-weight: 500;
}

.form-input {
	font-size: 30rpx;
	color: #333;
	padding: 10rpx 0;
}

.form-picker {
	display: flex;
	justify-content: space-between;
	align-items: center;
	padding: 10rpx 0;
	font-size: 30rpx;
	color: #333;
}

.placeholder {
	color: #999;
}

.picker-arrow {
	font-size: 36rpx;
	color: #ccc;
}

.rent-hint {
	font-size: 26rpx;
	color: #666;
	background: #f5f5f5;
	padding: 16rpx 20rpx;
	border-radius: 10rpx;
}

.submit-btn {
	background: linear-gradient(135deg, #007AFF, #5856D6);
	color: #fff;
	border-radius: 50rpx;
	padding: 30rpx;
	text-align: center;
	font-size: 32rpx;
	margin-top: 40rpx;
}
</style>
