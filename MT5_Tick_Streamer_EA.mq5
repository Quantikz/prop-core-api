//+------------------------------------------------------------------+
//|                                         MT5_Tick_Streamer_EA.mq5 |
//|              Optimized EA to stream ticks to PropCore Backend    |
//+------------------------------------------------------------------+
#property copyright "Your Company"
#property version   "1.10"
#property strict

//--- Input parameters
input string   BackendURL          = "http://your-server.com/v1/price/tick";
input int      UpdateIntervalMs    = 500;        // 300-500ms recommended
input bool     SendOnPriceChange   = true;       // Also send immediately if price moves significantly
input int      MinPriceChangePoints = 5;         // Minimum points to trigger immediate send (for Gold = 0.05)

//--- Global variables
datetime lastSendTime = 0;
double   lastBid      = 0;
double   lastAsk      = 0;

//+------------------------------------------------------------------+
//| Expert initialization function                                   |
//+------------------------------------------------------------------+
int OnInit()
{
   if(StringLen(BackendURL) == 0)
   {
      Print("ERROR: Backend URL is empty!");
      return(INIT_FAILED);
   }
   
   EventSetMillisecondTimer(UpdateIntervalMs);
   Print("Tick Streamer EA started | Interval: ", UpdateIntervalMs, "ms");
   return(INIT_SUCCEEDED);
}

//+------------------------------------------------------------------+
//| Expert deinitialization function                                 |
//+------------------------------------------------------------------+
void OnDeinit(const int reason)
{
   EventKillTimer();
   Print("Tick Streamer EA stopped.");
}

//+------------------------------------------------------------------+
//| Timer function (runs every UpdateIntervalMs)                     |
//+------------------------------------------------------------------+
void OnTimer()
{
   SendTickData(false);
}

//+------------------------------------------------------------------+
//| OnTick - Check for significant price change                      |
//+------------------------------------------------------------------+
void OnTick()
{
   if(!SendOnPriceChange) return;
   
   MqlTick tick;
   if(!SymbolInfoTick(_Symbol, tick)) return;
   
   double priceChange = MathAbs(tick.bid - lastBid);
   int    pointsChange = (int)(priceChange * (SymbolInfoInteger(_Symbol, SYMBOL_DIGITS) == 5 ? 100000 : 10000));
   
   if(pointsChange >= MinPriceChangePoints)
   {
      SendTickData(true);
   }
}

//+------------------------------------------------------------------+
//| Send tick data to backend                                        |
//+------------------------------------------------------------------+
void SendTickData(bool isImmediate)
{
   MqlTick tick;
   if(!SymbolInfoTick(_Symbol, tick)) return;
   
   if(tick.bid == lastBid && tick.ask == lastAsk && !isImmediate) return;
   
   string json = StringFormat(
      "{\"symbol\":\"%s\",\"bid\":%.5f,\"ask\":%.5f,\"time\":%I64d}",
      _Symbol, tick.bid, tick.ask, tick.time
   );
   
   char post[];
   char result[];
   string headers = "Content-Type: application/json\r\n";
   
   StringToCharArray(json, post, 0, StringLen(json));
   
   int httpCode = WebRequest("POST", BackendURL, headers, 2000, post, result, headers);
   
   if(httpCode == 200)
   {
      lastBid = tick.bid;
      lastAsk = tick.ask;
   }
   else if(httpCode != -1)
   {
      Print("HTTP Error: ", httpCode);
   }
}
//+------------------------------------------------------------------+