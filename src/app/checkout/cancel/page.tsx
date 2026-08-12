"use client"

import Header from "@/components/Header"
import Footer from "@/components/Footer"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { XCircle, ArrowLeft, ShoppingCart } from "lucide-react"
import Link from "next/link"

export default function CheckoutCancelPage() {
  return (
    <>
      <Header />
      <div className="container py-16">
        <Card className="max-w-2xl mx-auto">
          <CardContent className="pt-12 pb-8 text-center">
            {/* Cancel Icon */}
            <div className="mb-6">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center mx-auto">
                <XCircle className="w-12 h-12 text-red-600" />
              </div>
            </div>

            {/* Cancel Message */}
            <h1 className="text-3xl font-bold text-gray-900 mb-3">
              Payment Cancelled
            </h1>
            <p className="text-lg text-gray-600 mb-8">
              Your payment was cancelled. No charges were made to your account.
            </p>

            {/* Info Box */}
            <div className="bg-gray-50 rounded-lg p-6 mb-8 text-left">
              <h2 className="font-semibold text-gray-900 mb-3">
                What happened?
              </h2>
              <p className="text-sm text-gray-700 mb-4">
                You cancelled the payment process or closed the payment window. Your cart items are still saved and waiting for you.
              </p>
              <p className="text-sm text-gray-700">
                If you experienced any issues during checkout, please contact our support team.
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/cart">
                <Button className="w-full sm:w-auto">
                  <ShoppingCart className="w-4 h-4 mr-2" />
                  Return to Cart
                </Button>
              </Link>
              <Link href="/">
                <Button variant="outline" className="w-full sm:w-auto">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Continue Shopping
                </Button>
              </Link>
            </div>

            {/* Help Text */}
            <div className="mt-8 pt-6 border-t text-sm text-gray-600">
              <p>Need help? Contact us at <a href="mailto:support@example.com" className="text-primary hover:underline">support@example.com</a></p>
            </div>
          </CardContent>
        </Card>
      </div>
      <Footer />
    </>
  )
}
