plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "app.oree.browser"
    compileSdk = 35

    defaultConfig {
        applicationId = "app.oree.browser"
        minSdk = 26
        targetSdk = 35
        versionCode = 142
        versionName = "1.4.2"

        buildConfigField(
            "String",
            "UPDATE_MANIFEST_URL",
            "\"https://ais-pre-smviredewwyytdvgr7qhxw-15122502736.asia-northeast1.run.app/version.json\""
        )
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    buildFeatures {
        buildConfig = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
}
