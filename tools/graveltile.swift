// the owner's gravel path set (slls666, CC-BY-4.0) -> one 512² tile: the diffuse with its occlusion baked in (the island's shader
// takes its relief from the brightness), the tyre-worn stripes running down v — laid along each path, u across it.
// usage: swift tools/graveltile.swift diffuse.png occlusion.png out.jpg [preview2x2.jpg]
import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers
let a = CommandLine.arguments
func load(_ p: String, _ N: Int) -> [UInt8] {
  let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: p) as CFURL, nil)!
  let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
  var px = [UInt8](repeating: 0, count: N * N * 4)
  let ctx = CGContext(data: &px, width: N, height: N, bitsPerComponent: 8, bytesPerRow: N * 4, space: CGColorSpaceCreateDeviceRGB(), bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
  ctx.interpolationQuality = .high
  ctx.draw(img, in: CGRect(x: 0, y: 0, width: N, height: N))
  return px
}
let N = 512
let d = load(a[1], N), o = load(a[2], N)
var O = [UInt8](repeating: 255, count: N * N * 4)
for i in 0..<(N * N) { let ao = Float(o[i * 4]) / 255, k = 0.5 + 0.5 * ao; for c in 0..<3 { O[i * 4 + c] = UInt8(max(0, min(255, Float(d[i * 4 + c]) * k))) } }
let cs = CGColorSpaceCreateDeviceRGB()
func save(_ buf: inout [UInt8], _ W: Int, _ H: Int, _ p: String, _ q: Double) {
  let oc = CGContext(data: &buf, width: W, height: H, bitsPerComponent: 8, bytesPerRow: W * 4, space: cs, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
  let dst = CGImageDestinationCreateWithURL(URL(fileURLWithPath: p) as CFURL, UTType.jpeg.identifier as CFString, 1, nil)!
  CGImageDestinationAddImage(dst, oc.makeImage()!, [kCGImageDestinationLossyCompressionQuality: q] as CFDictionary)
  CGImageDestinationFinalize(dst)
}
save(&O, N, N, a[3], 0.84)
if a.count > 4 {   // a 2×2 of it, to see whether it wraps
  var T = [UInt8](repeating: 255, count: 4 * N * N * 4)
  for y in 0..<(2 * N) { for x in 0..<(2 * N) { let s = ((y % N) * N + x % N) * 4, t = (y * 2 * N + x) * 4; for c in 0..<3 { T[t + c] = O[s + c] } } }
  save(&T, 2 * N, 2 * N, a[4], 0.8)
}
