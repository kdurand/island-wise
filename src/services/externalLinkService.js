import { Alert, Linking } from 'react-native';

export async function openWebsite(url) {
  try {
    if (
      typeof url !== 'string' ||
      !url.startsWith('https://')
    ) {
      throw new Error('Invalid website URL');
    }

    await Linking.openURL(url);

    return true;
  } catch (err) {
    console.error(
      'Unable to open website:',
      err
    );

    Alert.alert(
      'Unable to open website',
      'Please check your connection or try again using your browser.'
    );

    return false;
  }
}

export async function openPhoneDialler(phone) {
  try {
    if (
      typeof phone !== 'string' ||
      !/^\+?\d+$/.test(phone)
    ) {
      throw new Error('Invalid phone number');
    }

    await Linking.openURL(`tel:${phone}`);

    return true;
  } catch (err) {
    console.error(
      'Unable to open phone dialler:',
      err
    );

    Alert.alert(
      'Unable to open dialler',
      `Please dial ${phone} manually.`
    );

    return false;
  }
}