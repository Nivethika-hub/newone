import React, { useState } from 'react'

const ERROR_IMG_SRC = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200' width='100%' height='100%'><rect width='200' height='200' fill='%23F4F1EA'/><g transform='translate(100,90) scale(1.5)'><path d='M0,-20 C10,-10 15,0 15,10 C15,20 5,25 0,25 C-5,25 -15,20 -15,10 C-15,0 -10,-10 0,-20 Z' fill='%234C6444' opacity='0.85'/><path d='M0,-20 L0,25' stroke='%23CABA9C' stroke-width='1.5'/><path d='M0,-10 C5,-8 8,-5 10,-2' stroke='%23CABA9C' stroke-width='1.2' fill='none'/><path d='M0,-2 C5,0 8,3 10,6' stroke='%23CABA9C' stroke-width='1.2' fill='none'/><path d='M0,-10 C-5,-8 -8,-5 -10,-2' stroke='%23CABA9C' stroke-width='1.2' fill='none'/><path d='M0,-2 C-5,0 -8,3 -10,6' stroke='%23CABA9C' stroke-width='1.2' fill='none'/></g><text x='100' y='160' text-anchor='middle' font-family='system-ui, sans-serif' font-size='12' font-weight='500' fill='%238A6240'>EcoFinds Image</text></svg>";

export function ImageWithFallback(props: React.ImgHTMLAttributes<HTMLImageElement>) {
  const [didError, setDidError] = useState(false)

  const handleError = () => {
    setDidError(true)
  }

  const { src, alt, style, className, ...rest } = props

  return didError ? (
    <div
      className={`inline-block bg-gray-100 text-center align-middle ${className ?? ''}`}
      style={style}
    >
      <div className="flex items-center justify-center w-full h-full">
        <img src={ERROR_IMG_SRC} alt="Error loading image" {...rest} data-original-url={src} />
      </div>
    </div>
  ) : (
    <img src={src} alt={alt} className={className} style={style} {...rest} onError={handleError} />
  )
}
