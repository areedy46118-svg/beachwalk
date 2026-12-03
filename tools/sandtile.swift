// the owner's black sand photo -> a seamless 512² tile: centre square, scaled, its broad shading taken out (divided by a wide blur),
// and made to wrap (blended with itself rolled by half, weighted to the roll at the edges)
import Foundation
import CoreGraphics
import ImageIO
import UniformTypeIdentifiers
let a = CommandLine.arguments
let src = CGImageSourceCreateWithURL(URL(fileURLWithPath: a[1]) as CFURL, nil)!
let img = CGImageSourceCreateImageAtIndex(src, 0, nil)!
let side = min(img.width, img.height) * 2 / 5   // (the photo is sharp only in its middle: the blurred edges tiled as blotches)
let crop = img.cropping(to: CGRect(x: (img.width - side) / 2, y: (img.height - side) / 2, width: side, height: side))!
let N = 512
var px = [UInt8](repeating: 0, count: N * N * 4)
let cs = CGColorSpaceCreateDeviceRGB()
let ctx = CGContext(data: &px, width: N, height: N, bitsPerComponent: 8, bytesPerRow: N * 4, space: cs, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)!
ctx.interpolationQuality = .high
ctx.draw(crop, in: CGRect(x: 0, y: 0, width: N, height: N))
var L = [Float](repeating: 0, count: N * N * 3)
for i in 0..<(N * N) { for c in 0..<3 { L[i * 3 + c] = Float(px[i * 4 + c]) / 255 } }
// a wide box blur (three passes, wrapping) of the luminance
func blur(_ v: [Float], _ r: Int) -> [Float] {
  var a = v, b = v
  for _ in 0..<3 {
    for y in 0..<N { var s: Float = 0; for k in -r...r { s += a[y * N + ((k % N) + N) % N] }
      for x in 0..<N { b[y * N + x] = s / Float(2 * r + 1); s += a[y * N + (x + r + 1) % N] - a[y * N + ((x - r) % N + N) % N] } }
    for x in 0..<N { var s: Float = 0; for k in -r...r { s += b[(((k % N) + N) % N) * N + x] }
      for y in 0..<N { a[y * N + x] = s / Float(2 * r + 1); s += b[((y + r + 1) % N) * N + x] - b[(((y - r) % N + N) % N) * N + x] } }
  }
  return a
}
var lum = [Float](repeating: 0, count: N * N)
for i in 0..<(N * N) { lum[i] = 0.3 * L[i * 3] + 0.55 * L[i * 3 + 1] + 0.15 * L[i * 3 + 2] }
let bl = blur(lum, 12)
var mean: Float = 0; for v in lum { mean += v }; mean /= Float(N * N)
var H = [Float](repeating: 0, count: N * N * 3)
for i in 0..<(N * N) { let k = mean / max(0.02, bl[i]); for c in 0..<3 { H[i * 3 + c] = L[i * 3 + c] * k } }
// seamless: out = w·I(x) + (1−w)·I(x + N/2), w = sin²(πx/N)·sin²(πy/N) — the rolled copy owns the edges, where it is continuous
var mc: [Float] = [0, 0, 0]; for i in 0..<(N * N) { for c in 0..<3 { mc[c] += H[i * 3 + c] } }; for c in 0..<3 { mc[c] /= Float(N * N) }
var O = [UInt8](repeating: 255, count: N * N * 4)
for y in 0..<N { for x in 0..<N {
  let w = pow(sin(Float.pi * Float(x) / Float(N)), 2) * pow(sin(Float.pi * Float(y) / Float(N)), 2)
  let ww = sqrt(w)
  let j = ((y + N / 2) % N) * N + (x + N / 2) % N, i = y * N + x
  let nrm = 1 / sqrt(ww * ww + (1 - ww) * (1 - ww))   // (variance kept: a plain mix of two grains is flatter where they meet — a ring)
  for c in 0..<3 { let m = mc[c]; let v = m + (ww * (H[i * 3 + c] - m) + (1 - ww) * (H[j * 3 + c] - m)) * nrm; O[i * 4 + c] = UInt8(max(0, min(255, v * 255))) }
} }
let oc = CGContext(data: &O, width: N, height: N, bitsPerComponent: 8, bytesPerRow: N * 4, space: cs, bitmapInfo: CGImageAlphaInfo.noneSkipLast.rawValue)!
let out = oc.makeImage()!
let dst = CGImageDestinationCreateWithURL(URL(fileURLWithPath: a[2]) as CFURL, UTType.jpeg.identifier as CFString, 1, nil)!
CGImageDestinationAddImage(dst, out, [kCGImageDestinationLossyCompressionQuality: 0.86] as CFDictionary)
CGImageDestinationFinalize(dst)
print("mean lum", mean)
