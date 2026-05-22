require 'json'

package = JSON.parse(File.read(File.join(__dir__, 'package.json')))

Pod::Spec.new do |s|
  s.name         = 'screen-time'
  s.version      = package['version']
  s.summary      = 'iOS Screen Time native module for ScreenBank'
  s.homepage     = 'https://github.com/tmoh/screenbank'
  s.license      = { :type => 'MIT' }
  s.author       = 'Thomas Moh'
  s.platform     = :ios, '15.1'
  s.source       = { :path => '.' }
  s.source_files = 'ios/ScreenTimeModule.swift', 'ios/ScreenTimeBridge.m'
  s.frameworks   = 'FamilyControls', 'DeviceActivity'
  s.dependency   'React-Core'
end
